> **작업 순서** · 이 문서와 [프로젝트 안내](./README.md)를 먼저 읽는다. 수정할 파일까지 경로를 따라 하위 지침을 확인하고, 기존 변경 사항과 이번 작업의 검증 범위를 구분한다.

<!-- repo-navigation:begin -->
# 에이전트 작업 가이드 · guest-workbench

Guest Workbench — VMware Workstation과 유사한 로컬 가상 머신 관리 환경입니다.

- 가상 머신 목록·상세·작업 요청 간에 선택한 대상 ID가 유지되는지 확인한다. 실행 중인 게스트에 조작을 보내지 말고 상태 전이 중 중복 클릭과 연결 중단을 대역으로 검증한다.
- 작업 전 읽을 문서 · `CONTRIBUTING.md`, `README.md`, `DESIGN.md`.

## 변경 지점 찾기

- 환경·빌드 설정 · `setup.cfg`, `pyproject.toml`. 버전과 작업 디렉터리를 확인하고 기존 잠금 파일을 유지한다.
- 진입 후보 — `web/app.js` · `updatePauseLabel`, `setControls`, `perform` · `URL.createObjectURL`
- 명령 진입 — `virtinst/cli.py` · `_virtcli_class_init`, `_virtcli_class_init_common`, `_parse`, `parse` · `argparse`, `add_argument`, `pytest`
- 설정·등록 — `virtManager/config.py` · `_parse_key`, `_init_css`, `is_initialized`, `get_stats_update_interval`
- 핵심 로직 — `virtManager/engine.py` · `_handle_conn_error`, `_default_startup`, `_init_gtk_application`, `start`
- 화면 구성 — `web/index.html` · `reset`, `save`, `disk`, `ram`
- 산출물 생성 — `virtinst/xmlbuilder.py` · `_parse_with_children`, `parse`, `_add_parse_bits`, `_validate_xmlbuilder`
- `virtManager/asyncjob.py` · `_simple_async`, `start`, `vmmAsyncJob`, `update`
- 설정·등록 — `virtinst/buildconfig.py` · `_BuildConfig`, `_get_param`, `_split_list`, `_set_paths_by_prefix`

## 함께 추적할 참조

- `virtinst/cli.py`에서 참조하는 경로 · `virtinst/buildconfig.py`, `virtinst/connection.py`, `virtinst/guest.py`, `virtinst/logger.py`.
- `virtManager/config.py`에서 참조하는 경로 · `virtManager/lib/inspection.py`.
- `virtManager/engine.py`에서 참조하는 경로 · `virtManager/baseclass.py`, `virtManager/createconn.py`, `virtManager/connmanager.py`, `virtManager/lib/inspection.py`.
- `web/index.html`에서 참조하는 경로 · `web/style.css`, `web/app.js`.
- 이름이나 형식을 바꾸기 전에 참조 측의 기본값과 경로 해석을 확인한다. 직접 적힌 참조만으로 동적 로딩이나 모든 호출 관계가 드러나지는 않는다.
- 작성 당시 변경 이력에서 함께 살펴볼 파일 · `web/app.js`, `web/index.html`, `workbench/evidence/REPORT.ko.md`. 작업 시점에는 `git log -5 --oneline -- .`에서 범위를 다시 확인한다.

## 작업 순서와 회귀 기준

- `web/app.js` · `perform` 정의 부근의 `setControls` 호출을 대조한다. 입력 가공과 결과 반영 중 어느 단계에서 값이 달라지는지 나눠 본다.
- `virtinst/cli.py`의 `validate_disk` 본문에서 `check_path_search`, `_optional_fail` 호출을 확인한다. 반환 형식이나 예외 처리를 바꾸면 이 호출부의 분기도 검토한다.
- `virtManager/lib/inspection.py`의 `_perform_inspection` 본문에서 `_inspection_error` 호출을 확인한다. 반환 형식이나 예외 처리를 바꾸면 이 호출부의 분기도 검토한다.
- `web/app.js` · `focusin`, `focusout`, `keydown` 이벤트 등록 지점을 찾는다. 동일 동작에서 핸들러가 두 번 불리거나 화면 전환 후 남는지 확인한다.
- 대표 입력 한 건으로 변경 전 결과를 남긴다. 정상 입력과 빈 값, 경계값을 비교한다. 성공 후 같은 동작을 다시 수행했을 때 이전 결과와 상태가 섞이지 않는지 확인한다.
- 모바일 세로 화면과 넓은 화면에서 긴 제목, 키보드 포커스, 뒤로 이동과 다시 열기를 확인한다. 표시만 바꾼 경우 저장 형식과 원본 값이 유지되는지 대조한다.

## 검증과 인계

- `tests/test_uriparse.py` 검토할 사례 · `test_magicuri_connver`.
- `tests/test_cli.py` 검토할 사례 · `test_virtinstall_no_testsuite`.
- `tests/test_conn.py` 검토할 사례 · `test_misc`, `test_default_uri`.
- 빠른 구문 검사 · `python3 -m py_compile virtinst/cli.py`, `python3 -m py_compile virtManager/config.py`. 파싱 성공만으로 동작을 판정하지 않는다.
- 검사 후보 · `tests/uitests/lib/app.py` — `check`, `manager_open_createconn`.
- 검사 후보 · `tests/test_uriparse.py` — `_run`, `test_magicuri_connver`.
- 검사 후보 · `tests/test_xmlparse.py` — `_make_checker`, `_get_test_content`.
- 검사 후보 · `tests/urlfetcher_mock.py` — `setup_mock`, `_map_mock_url_to_file`.
- 자동화 정의 · `.github/workflows/ci.yml`, `.github/workflows/codespell.yml`, `.github/workflows/pre-commit.yml`. 트리거와 작업 경로를 읽고 배포·외부 쓰기 단계를 로컬 테스트로 실행하지 않는다.
- 작업 전후 `git status --short`로 기존 변경을 구분한다. `git diff --cached --check`와 `git diff --cached --stat`으로 커밋 범위를 확인한다. 실행한 검사와 미실행 사유를 구분하고 인증값과 개인 자료는 제외한다.
<!-- repo-navigation:end -->

<!-- guide-maintenance:begin -->
## 작업 지침을 갱신할 때

- 설정 입력과 생성 결과를 대조하고 실제 게스트를 기동하지 않는 검사와 기기 검증을 구분한다. (`meson.build`, `tests/`)
- 원본이나 생성 경로가 바뀌면 이 문서의 해당 경로와 검증 방법을 갱신한다. 실행 명령은 작업 위치와 통과 기준을 함께 적고 배포 단계가 있으면 반영 대상까지 확인한다.
- 새 저장소를 만들면 그 코드와 설정을 조사해 첫 커밋에 루트 `AGENTS.md`를 포함한다. 목적, 편집 원본과 생성물, 검증한 명령과 통과 기준, 해당하는 배포 절차를 적고 첫 푸시 후 원격 파일을 확인한다.
<!-- guide-maintenance:end -->
