const el=id=>document.getElementById(id);
let vm,paused=false;
function controls(on){
  for(const id of ['pause','reset','off','save','restore'])el(id).disabled=!on;
  for(const id of ['boot','disk','ram'])el(id).disabled=on;
}
async function powerOff(){
  const current=vm;vm=null;
  try{if(current)await current.destroy()}finally{paused=false;el('pause').textContent='일시 정지';controls(false);el('status').textContent='꺼짐'}
}
el('boot').onclick=async()=>{
  const file=el('disk').files[0];
  el('boot').disabled=true;el('status').textContent='부팅 중';
  try{
    const media=file?{buffer:file}:{url:'demo.img'};
    const slot=!file?'fda':file.name.toLowerCase().endsWith('.iso')?'cdrom':'hda';
    vm=new V86({wasm_path:'vendor/v86.wasm',bios:{url:'vendor/bios.bin'},vga_bios:{url:'vendor/vgabios-stdvga.bin'},memory_size:Number(el('ram').value)*1048576,screen_container:el('screen'),autostart:true,[slot]:media});
    vm.add_listener('emulator-ready',()=>{controls(true);el('status').textContent='실행 중'})
  }catch(err){await powerOff();el('status').textContent='부팅 실패 · '+err.message}
};
el('off').onclick=powerOff;
el('pause').onclick=async()=>{if(paused)vm.run();else await vm.stop();paused=!paused;el('pause').textContent=paused?'계속 실행':'일시 정지';el('status').textContent=paused?'일시 정지':'실행 중'};
el('reset').onclick=()=>{vm.restart();if(paused)el('pause').click()};
el('save').onclick=async()=>{try{const data=await vm.save_state();const url=URL.createObjectURL(new Blob([data]));const a=document.createElement('a');a.href=url;a.download='guest.state';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}catch(err){el('status').textContent=err.message}};
el('restore').onchange=async e=>{try{if(e.target.files[0]){await vm.restore_state(await e.target.files[0].arrayBuffer());el('status').textContent='상태를 복원했습니다.'}}catch(err){el('status').textContent='복원 실패 · '+err.message}finally{e.target.value=''}};
