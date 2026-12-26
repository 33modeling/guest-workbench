const el = id => document.getElementById(id);
const machineControls = ['pause', 'reset', 'off', 'save', 'restore'];
const bootControls = ['boot', 'disk', 'ram'];
const screen = el('screen');
let vm = null;
let ready = false;
let paused = false;
let busy = false;

// 같은 화면 노드를 확대하므로 게스트를 다시 시작하거나 가상 디스크를 바꾸지 않는다.
const consolePanel = screen.parentElement;
const expand = document.createElement('button');
expand.id = 'expand';
expand.type = 'button';
expand.setAttribute('aria-controls', 'screen');
screen.before(expand);
let enlarged = false;
function resizeConsole(enabled) {
  enlarged = enabled;
  consolePanel.classList.toggle('console-expanded', enabled);
  expand.textContent = enabled ? '기본 크기로' : '콘솔 확대';
  expand.setAttribute('aria-pressed', String(enabled));
}
expand.onclick = () => {
  resizeConsole(!enlarged);
  if (enlarged) screen.focus();
  else expand.focus({preventScroll: true});
};
consolePanel.addEventListener('keydown', event => {
  if (!enlarged || event.key !== 'Escape' || event.shiftKey || screen.contains(event.target)) return;
  event.preventDefault();
  resizeConsole(false);
  expand.focus();
});
resizeConsole(false);

function setControls() {
  expand.disabled = !ready || busy;
  if (!ready && enlarged) resizeConsole(false);
  for (const id of machineControls) el(id).disabled = !ready || busy;
  for (const id of bootControls) el(id).disabled = Boolean(vm) || busy;
}

function updatePauseLabel() {
  el('pause').textContent = paused ? '계속 실행' : '일시 정지';
}

async function perform(operation, errorLabel) {
  if (busy) return;
  busy = true;
  setControls();
  try {
    await operation();
  } catch (error) {
    el('status').textContent = errorLabel + ' · ' + error.message;
  } finally {
    busy = false;
    setControls();
  }
}

el('boot').onclick = () => perform(async () => {
  const file = el('disk').files[0];
  const media = file ? {buffer: file} : {url: 'demo.img'};
  const slot = !file ? 'fda' : file.name.toLowerCase().endsWith('.iso') ? 'cdrom' : 'hda';
  el('status').textContent = '부팅 중';
  const current = new V86({
    wasm_path: 'vendor/v86.wasm',
    bios: {url: 'vendor/bios.bin'},
    vga_bios: {url: 'vendor/vgabios-stdvga.bin'},
    memory_size: Number(el('ram').value) * 1048576,
    screen_container: screen,
    autostart: true,
    [slot]: media,
  });
  vm = current;
  current.keyboard_set_status(screen.contains(document.activeElement));
  current.add_listener('emulator-ready', () => {
    if (vm !== current) return;
    ready = true;
    setControls();
    el('status').textContent = '실행 중';
  });
  current.add_listener('download-error', () => {
    if (vm !== current || ready) return;
    void perform(async () => {
      try {
        await current.destroy();
      } finally {
        vm = null;
        el('status').textContent = '부팅 파일을 불러오지 못했습니다. 다시 시도하세요.';
      }
    }, '부팅 정리 실패');
  });
}, '부팅 실패');

screen.addEventListener('focusin', () => vm?.keyboard_set_status(true));
screen.addEventListener('focusout', event => {
  if (!screen.contains(event.relatedTarget)) vm?.keyboard_set_status(false);
});
screen.addEventListener('keydown', event => {
  if (!event.shiftKey || event.key !== 'Escape') return;
  event.preventDefault();
  event.stopPropagation();
  const target = enlarged ? expand : el('pause').disabled ? el('ram') : el('pause');
  if (target.disabled) screen.blur();
  else target.focus();
});

el('off').onclick = () => perform(async () => {
  await vm.destroy();
  vm = null;
  ready = false;
  paused = false;
  updatePauseLabel();
  el('status').textContent = '꺼짐';
}, '종료 실패');

el('pause').onclick = () => perform(async () => {
  if (paused) await vm.run();
  else await vm.stop();
  paused = !paused;
  updatePauseLabel();
  el('status').textContent = paused ? '일시 정지' : '실행 중';
}, '실행 상태 전환 실패');

el('reset').onclick = () => perform(async () => {
  await vm.restart();
  if (paused) await vm.run();
  paused = false;
  updatePauseLabel();
  el('status').textContent = '실행 중';
}, '다시 시작 실패');

el('save').onclick = () => perform(async () => {
  const data = await vm.save_state();
  const url = URL.createObjectURL(new Blob([data]));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'guest.state';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}, '상태 저장 실패');

el('restore').onchange = event => {
  const input = event.target;
  const file = input.files[0];
  input.value = '';
  if (!file) return;
  return perform(async () => {
    await vm.restore_state(await file.arrayBuffer());
    el('status').textContent = '상태를 복원했습니다.';
  }, '상태 복원 실패');
};

setControls();
