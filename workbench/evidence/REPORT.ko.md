# 게스트 워크벤치 분석 보고서

Ghidra · 네이티브로 조사한 대상은 vmware-toolbox-cmd입니다.

## 분석 결과

- elf · x86_64 · SHA-256 f917c490ce4896a4a645db62261f953415f69581e5bdcc502bc34c8bff4e45c5
- REA 6.8.0 / Ghidra 12.1.4 · 프로시저 337개, 문자열 341개, 세그먼트 34개. 증거 ID ev_a7429c33d8fe7a4d82a273a2b4b4f38035974da1ffed30bb593c6fd79d3a77a5
- 독립 headless 패스의 함수 310개. VMGuestLib_GetCpuLimitMHz, VMGuestLib_GetMemBalloonedMB, GuestInfo_GetNicInfo 심볼로 게스트와 호스트 간 CPU·메모리·NIC 정보 인터페이스를 확인했다.

## 구현 기능

- VMDK 임시 부팅
- 브라우저 ISO·RAW 부팅
- 일시 정지·재개
- 상태 저장·복원

## 검증 범위

분석 대상은 게스트 유틸리티다. 호스트 하이퍼바이저의 스케줄러나 가상 GPU 내부는 미검증이다.

[전체 보고서](https://33modeling.pages.dev/rea-board/reports.html#guest-workbench)
