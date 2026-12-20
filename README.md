# Guest Workbench

> **에이전트 작업 안내** · 수정 전 [AGENTS.md](./AGENTS.md)를 먼저 읽고 작업할 하위 폴더의 지침도 확인하세요. 자동으로 읽지 않는 도구에서는 첫 요청에 `저장소 루트의 AGENTS.md와 작업 경로의 하위 지침을 먼저 읽고 진행해.`를 덧붙이세요.

VMware Workstation과 유사한 로컬 가상 머신 관리 환경입니다. 기반 관리자는 virt-manager이고, 단일 VMDK를 임시 부팅하는 한국어 도구를 추가했습니다. Linux x86-64에서 Python 3, python3-tk, qemu-utils, qemu-system-x86, qemu-system-gui를 사용합니다.

```sh
python3 workbench/desktop.py
python3 workbench/preview.py guest.vmdk --memory 2048 --cores 2
python3 -m unittest discover -s workbench
```

신뢰할 수 있는 로컬 BIOS 부팅 디스크를 선택하세요. ISO 설치·영구 VM·가상 네트워크는 아래의 virt-manager 설치 절차를 이용합니다. 빠른 미리보기에서는 디스크 위에 임시 qcow2를 만들고 NIC 없이 부팅합니다. 게스트를 종료하면 세션에서 변경한 내용이 사라집니다. VMDK가 여러 extent를 가리키면 해당 파일도 원래 위치에 있어야 합니다.

## Workstation 기능 분석

| 사용자 작업 | 대응 경로 | 동작 조건 |
|---|---|---|
| VM 라이브러리·생성 마법사·장치 설정 | ui/manager.ui, createvm.ui, details.ui | 기존 virt-manager와 libvirt 연결 사용 |
| 전원·콘솔·설치 화면 | virtManager, ui/console.ui | 호스트와 게스트 장치가 지원하는 표시 방식 사용 |
| 스냅샷 및 복제 | virtManager/details/snapshots.py, virtinst/cloner.py | 지원 여부는 libvirt 드라이버와 스토리지 형식에 따름 |
| 네트워크 설정 | ui/createnet.ui 및 도메인 NIC 설정 | libvirt 가상 네트워크 관리. 미리보기에는 NIC 없음 |
| VMware 디스크 임시 실행 | workbench/preview.py | 원본 VMDK 읽기, 임시 쓰기 계층, KVM 사용 가능 시 가속, TCG 대체 |
| 게스트 자원 정보 | open-vm-tools에서 호스트·게스트 정보 API 식별 | VMware 게스트 통계 프로토콜 구현 범위 밖 |
| VMware 전용 호환성 | VMX 전체 설정, VMware 메모리 스냅샷, vSphere, 암호화·vTPM 상태 이전, VMware 가상 GPU | 지원하지 않음 |

분석 기준은 [Broadcom 데스크톱 하이퍼바이저 안내](https://blogs.vmware.com/cloud-foundation/2024/11/11/vmware-fusion-and-workstation-are-now-free-for-all-users/)와 [Workstation 릴리스 설명](https://blogs.vmware.com/cloud-foundation/2026/05/14/announcing-vmware-workstation-and-fusion-26h1/)입니다.

## 바이너리 근거와 검증

Ubuntu open-vm-tools 13.0.10의 vmware-toolbox-cmd를 REA 6.8과 Ghidra 12.1.4로 분석해 프로시저 337개를 식별했습니다. 독립 Ghidra 12.2 패스에서는 함수 310개를 식별했습니다. VMGuestLib_OpenHandle, VMGuestLib_GetCpuLimitMHz, VMGuestLib_GetMemBalloonedMB, GuestInfo_GetNicInfo가 게스트 통합 계층의 경계를 보여줍니다. Workstation 호스트 실행 파일과 가상화 엔진 내부는 분석하지 않았습니다. [분석 기록](workbench/evidence)

통합 검사는 부팅 섹터가 있는 VMDK를 생성해 QEMU에서 실제 게스트 명령을 실행합니다. 게스트가 지정 값 42를 출력해 종료 코드 85가 나오는지, 임시 파일이 삭제되는지, 원본 SHA-256이 유지되는지 검사했습니다. 한국어 창은 Xvfb에서 표시를 확인했습니다. 전체 OS 설치와 상속한 virt-manager GUI는 검증하지 않았습니다. 현재 호스트에는 LibvirtGLib 런타임이 없습니다.

## 기반 프로젝트

# Virtual Machine Manager

`virt-manager` is a graphical tool for managing virtual machines
via [libvirt](https://libvirt.org). Most usage is with QEMU/KVM
virtual machines, but Xen and libvirt LXC containers are well
supported. Common operations for any libvirt driver should work.

Several command line tools are also provided:

 - `virt-install`: Create new libvirt virtual machines
 - `virt-clone`: Duplicate existing libvirt virtual machines
 - `virt-xml`: Edit existing libvirt virtual machines/manipulate libvirt XML

For dependency info and installation instructions, see the
[INSTALL.md](INSTALL.md) file. If you just want to quickly test the
code from a git checkout, you can launch any of the commands like:

```sh
./virt-manager --debug ...
```

## Contact

 - For IRC we use #virt on OFTC.
 - For bug reporting info, see
   [virt-manager bug reporting](https://virt-manager.org/bugs).
 - There are further project details on the
   [virt-manager](https://virt-manager.org/) website.
 - See the [CONTRIBUTING.md](CONTRIBUTING.md) file for info about submitting patches or
   contributing translations.

## 웹에서 부팅

[33modeling 게스트 워크벤치](https://33modeling.pages.dev/guest-workbench/)에서 BIOS 부팅 가능한 x86 ISO 또는 RAW 디스크를 선택합니다. 파일을 생략하면 내장 부팅 예제가 시작됩니다. 정지·재개, 재시작, 전원 끄기, 상태 다운로드와 복원을 지원합니다. v86 0.5.494와 SeaBIOS를 브라우저 안에서 실행합니다. VMDK와 KVM 가속은 데스크톱 실행 경로에서 사용하세요.
