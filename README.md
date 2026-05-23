# 📋 파견업 관리 시스템 (4포탈 완성)

FreeLang v11 풀스택으로 구현한 파견업 인력 관리 시스템.  
본사 관리자, 구직자, 현장 소장, 고객사 4가지 포탈로 구성.  
인력 등록 → 거래처 관리 → 배정 → 출퇴근 기록 → 청구 관리까지 한 시스템에서 처리합니다.

---

## 🚀 실행 & 로그인

### PM2로 실행 (자동 4포탈 시작)

```bash
pm2 list | grep dispatch
```

**4개 포탈 포트**:
- **40105** — 본사 관리 (dispatch-app)
- **40106** — 구직자 포탈 (dispatch-worker-app)
- **40107** — 현장 소장 포탈 (dispatch-site-app)
- **40108** — 고객사 포탈 (dispatch-client-app)

### 테스트 계정

| 역할 | 포탈 | 이메일 | 암호 |
|------|------|--------|------|
| 구직자 | 40106 | worker@test.com | 1234 |
| 소장 | 40107 | manager@test.com | 1234 |
| 고객사 | 40108 | client@test.com | 1234 |
| 관리자 | 40105 | admin@test.com | 1234 |

> 💡 **인증 서버**: dclub-auth (포트 30100)  
> 테스트 계정은 로컬 환경 기준입니다. 실제 배포 시 별도 인증 설정 필요.

### 브라우저 접속

```
http://localhost:40105  → 본사 대시보드
http://localhost:40106  → 구직자 포탈 (배정 조회 + 출퇴근)
http://localhost:40107  → 소장 포탈 (배정 관리 + 실시간 알림)
http://localhost:40108  → 고객사 포탈 (청구서 조회 + 인력 현황)
```

---

## 📁 구조

```
dispatch-app/
├── app/
│   ├── server.fl          # 메인 서버 (라우트 + 부팅)
│   ├── api-workers.fl     # 인력 API 핸들러
│   ├── api-clients.fl     # 거래처 API 핸들러
│   ├── api-attendance.fl  # 출퇴근 API 핸들러
│   └── api-payroll.fl     # 급여 API 핸들러
├── lib/
│   ├── db.fl              # SQLite 스키마 초기화
│   ├── workers.fl         # 인력 CRUD
│   ├── clients.fl         # 거래처 CRUD
│   ├── attendance.fl      # 출퇴근 기록 + 집계
│   └── payroll.fl         # 급여 계산 + 지급 처리
├── ui/
│   └── index.html         # 5탭 대시보드 UI
└── FREEDOC.fds            # 프로젝트 메타데이터
```

---

## 🗃️ DB 스키마

| 테이블 | 설명 |
|--------|------|
| `workers` | 파견 인력 (이름, 연락처, 시급, 계좌) |
| `clients` | 거래처 (발주처, 담당자, 주소) |
| `assignments` | 파견 계약 (인력 ↔ 거래처 매핑) |
| `attendance` | 출퇴근 기록 (날짜, 출근/퇴근 시간, 휴게) |
| `payroll` | 급여 지급 내역 (기간, 시간, 지급액, 공제) |

DB 경로: `/tmp/dispatch-app.db` (SQLite)

---

## 🔌 API

### 인력

| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | `/api/workers` | 전체 목록 |
| GET | `/api/workers/:id` | 단건 조회 |
| POST | `/api/workers` | 등록 |
| PUT | `/api/workers/:id` | 수정 |
| DELETE | `/api/workers/:id` | 비활성화 |

### 거래처

| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | `/api/clients` | 전체 목록 |
| POST | `/api/clients` | 등록 |
| PUT | `/api/clients/:id` | 수정 |
| DELETE | `/api/clients/:id` | 삭제 |

### 출퇴근

| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | `/api/attendance/date/:date` | 날짜별 조회 (`YYYY-MM-DD`) |
| GET | `/api/attendance/worker/:id` | 인력별 조회 |
| GET | `/api/attendance/sum?worker_id=&from=&to=` | 기간별 근무시간 합계 |
| POST | `/api/attendance` | 기록 추가 |
| PUT | `/api/attendance/:id` | 수정 |

### 급여

| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | `/api/payroll` | 지급 내역 목록 |
| POST | `/api/payroll/calc` | 급여 계산 (미리보기) |
| POST | `/api/payroll` | 급여 내역 저장 |
| POST | `/api/payroll/:id/paid` | 지급 완료 처리 |

---

## 💰 급여 계산 방식

```
근무시간 = Σ (퇴근 - 출근 - 휴게시간)
총 지급액 = 근무시간 × 시급
공제액    = 총 지급액 × 3.3%  (사업소득세)
실지급액  = 총 지급액 - 공제액
```

---

## 🛠️ 스택

- **언어**: FreeLang v11.6.19
- **DB**: SQLite (`db-exec` / `db-query`)
- **포트**: 40105
- **UI**: 인라인 HTML/CSS/JS (서버사이드 렌더링)
- **배포**: PM2

---

## 📌 FreeLang v11 주의사항

```lisp
;; ✅ DB 정의는 반드시 (load ...) 보다 먼저
(define DB {:type "sqlite" :path "/tmp/dispatch-app.db"})
(load "lib/workers.fl")  ;; 핸들러에서 $DB 접근 가능

;; SELECT → db-query
(db-query $DB "SELECT * FROM workers" [])

;; INSERT / UPDATE / DELETE / CREATE TABLE → db-exec
(db-exec $DB "INSERT INTO workers ..." [...])
```

---

## 📅 Phase 계획

| Phase | 내용 | 상태 |
|-------|------|------|
| **1** | 인력/거래처/출퇴근/급여 기본 CRUD | ✅ 완료 |
| **2** | 파견 계약(assignments) 관리 + 계약별 시급 | 예정 |
| **3** | 월별 급여 일괄 계산 + CSV 내보내기 | 예정 |
| **4** | 근무 통계 차트 + 거래처별 인건비 집계 | 예정 |
