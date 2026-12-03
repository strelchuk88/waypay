# Архитектура WayPay (TravelPay)

> Рабочее название в ТЗ — **TravelPay**; бренд в коде/репо — **WayPay**. Источник: `ТЗ.md` (ревизия 2026-12-03). Чек-лист задач — `TASKS.md`.

## 1. Обзор продукта и scope

**WayPay** — Telegram Mini App, «платёжный помощник для туристов». Пользователь из России за рубежом: авторизуется через Telegram → нажимает «Сканировать QR» → сканирует QR торговой точки → видит сумму в рублях с учётом курса и наценки → подтверждает → получает статус.

**Scope (merchant QR only):** международная QR-оплата **мерчантам**.

| Страна | Платёжная сеть |
|---|---|
| Таиланд | PromptPay |
| Китай | Alipay |
| Вьетнам | локальные QR-сети |
| Индонезия | QRIS |

Вне scope (убрано из старого ТЗ): P2P-переводы, снятие наличных (ATM), eSIM, ИИ-перевод чека, рефералка. Наличие QR-парсера ≠ возможность оплаты — сеть включается только после подтверждения совместимости с провайдером.

Бизнес-модель: доход сервиса — наценка на курс и/или комиссия; пользователь видит итог до подтверждения.

## 2. Архитектура и стек

| Слой | Технологии |
|---|---|
| Frontend | React 19, TypeScript, Vite, `@tma.js/sdk`, Tailwind v4, `lucide-react` |
| Backend | Python 3.14, FastAPI, Pydantic v2, Uvicorn |
| ORM / миграции | SQLAlchemy 2 (async) + asyncpg, Alembic |
| БД | PostgreSQL (NUMERIC для денег) |
| Доп. инфраструктура | Redis (кэш/блокировки), фоновая очередь (Celery/аналог), Sentry, Docker Compose, nginx, HTTPS |

```
Telegram Mini App (React, frontend)
        │
        ▼
nginx :8080 (статика + proxy /api, /health)
        │
        ▼
FastAPI (app): auth, qr, exchange, payments, refunds, webhooks, admin
        │
        ├── PostgreSQL (users, transactions, providers, refunds, exchange_rates,
        │               webhook_events, ledger_entries)
        └── Платёжные шлюзы — BasePaymentProvider + Payment Router
            (Mock Provider в MVP; реальные — на этапе 6)
```

Целевая структура бэкенда (`app/`, по ТЗ §7): `api/`, `core/`, `models/`, `schemas/`, `services/`, `repositories/`, `providers/`, `qr/`, `payments/`, `refunds/`, `webhooks/`, `exchange/`, `workers/`, `admin/`, `security/`, `utils/`. Не допускать один большой файл с бизнес-логикой.

## 3. Схема базы данных (PostgreSQL)

Денежные значения — **NUMERIC**. Финансовые записи неизменяемы (исправления — компенсирующими записями).

### users
| Поле | Тип | Ограничения |
|---|---|---|
| id | UUID / BIGSERIAL PK | — |
| telegram_id | BIGINT | **UNIQUE** |
| username, first_name, last_name | TEXT | nullable |
| language | TEXT | default `'ru'` |
| created_at, updated_at | TIMESTAMPTZ | — |
| is_active | BOOLEAN | default `true` |

### transactions
| Поле | Тип | Примечание |
|---|---|---|
| id | UUID PK | — |
| user_id | FK → users | — |
| provider_id | FK → providers | nullable |
| provider_transaction_id | TEXT | — |
| idempotency_key | TEXT | **UNIQUE** |
| merchant_id, merchant_name | TEXT | nullable |
| country, payment_network | TEXT | — |
| qr_type | TEXT | `merchant`/`p2p`/`static`/`dynamic` |
| original_amount | NUMERIC | — |
| original_currency | CHAR(3) | — |
| exchange_rate, markup_percent | NUMERIC | — |
| provider_fee, service_fee, total_rub | NUMERIC | — |
| status | TEXT | enum из §5 |
| failure_code, failure_message | TEXT | nullable |
| created_at, updated_at, completed_at | TIMESTAMPTZ | — |

### providers
`id`, `name`, `country`, `payment_network`, `is_active`, `supported_currencies`, `min_amount`, `max_amount`, `api_base_url`, `configuration` (JSONB), `created_at`, `updated_at`. **Секреты не хранить в открытом виде** (env / secrets-manager).

### refunds
`id`, `transaction_id` (FK), `provider_refund_id`, `amount`, `currency`, `status`, `reason`, `created_at`, `updated_at`, `completed_at`.

### exchange_rates
`id`, `base_currency`, `quote_currency`, `base_rate`, `markup_percent`, `final_rate`, `source`, `valid_until`, `created_at`.

### webhook_events
`id`, `provider_id`, `event_id`, `transaction_id`, `event_type`, `payload` (JSONB), `signature_valid`, `processing_status`, `received_at`, `processed_at`.

### ledger_entries
Финансовый журнал для аудита/сверки (обязательства, комиссии, расчёты с провайдерами). **Не использовать как пользовательский кошелёк.** Записи неизменяемы.

### ER-диаграмма

```mermaid
erDiagram
    USERS ||--o{ TRANSACTIONS : "creates"
    PROVIDERS ||--o{ TRANSACTIONS : "processes"
    TRANSACTIONS ||--o{ REFUNDS : "has"
    PROVIDERS ||--o{ WEBHOOK_EVENTS : "emits"
    TRANSACTIONS ||--o{ WEBHOOK_EVENTS : "concerns"
    USERS ||--o{ LEDGER_ENTRIES : "audited"
    TRANSACTIONS ||--o{ LEDGER_ENTRIES : "journal"
```

## 4. API-контракты

Базовый префикс: `/api/v1`.

### Авторизация
- `POST /api/v1/auth/telegram` — проверка initData (реализовано).
- `GET  /api/v1/auth/me` — текущий пользователь (реализовано).

### QR
- `POST /api/v1/qr/parse` — распознать payload → унифицированная структура.
- `POST /api/v1/qr/validate` — проверить поддержку подключённым провайдером.
- `GET  /api/v1/qr/supported-networks` — список сетей/стран.

### Курсы
- `GET  /api/v1/exchange/rates` — актуальные курсы.
- `POST /api/v1/exchange/calculate` — расчёт суммы в RUB с наценкой.

### Платежи
- `POST /api/v1/payments/quote` — предварительный расчёт без создания.
- `POST /api/v1/payments/create` — создать платёж (с `idempotency_key`).
- `GET  /api/v1/payments/{transaction_id}` — детали.
- `GET  /api/v1/payments/{transaction_id}/status` — статус.
- `POST /api/v1/payments/{transaction_id}/cancel` — отмена.

### Возвраты
- `POST /api/v1/payments/{transaction_id}/refund` — серверная проверка прав и бизнес-правил.
- `GET  /api/v1/refunds/{refund_id}` — статус возврата.

### История
- `GET /api/v1/transactions` — список (только свои; фильтры).
- `GET /api/v1/transactions/{transaction_id}` — детали.

### Webhooks
- `POST /api/v1/webhooks/{provider}` — проверка подписи, идемпотентность, аудит.

### Админка (отдельная авторизация + RBAC)
- `GET  /api/v1/admin/transactions`
- `GET  /api/v1/admin/providers`, `POST /api/v1/admin/providers`, `PATCH /api/v1/admin/providers/{provider_id}`
- `GET  /api/v1/admin/exchange-rates`, `PATCH /api/v1/admin/markup`
- `GET  /api/v1/admin/refunds`, `GET /api/v1/admin/reconciliation`

## 5. Статусная машина транзакций

Статусы: `CREATED`, `WAITING_FOR_PAYMENT`, `PROCESSING`, `PENDING`, `SUCCESS`, `FAILED`, `UNKNOWN`, `REFUND_PENDING`, `REFUNDED`, `CANCELLED`.

```mermaid
stateDiagram-v2
    [*] --> CREATED
    CREATED --> WAITING_FOR_PAYMENT
    WAITING_FOR_PAYMENT --> PROCESSING
    PROCESSING --> PENDING
    PROCESSING --> SUCCESS
    PROCESSING --> FAILED
    PROCESSING --> UNKNOWN
    PENDING --> SUCCESS
    PENDING --> FAILED
    PENDING --> UNKNOWN
    UNKNOWN --> SUCCESS : сверка подтвердила
    UNKNOWN --> FAILED : только подтверждение провайдера
    UNKNOWN --> PENDING
    SUCCESS --> REFUND_PENDING : запрос возврата
    REFUND_PENDING --> REFUNDED
    REFUND_PENDING --> FAILED : возврат отклонён
    CREATED --> CANCELLED
    WAITING_FOR_PAYMENT --> CANCELLED
    PROCESSING --> CANCELLED
    SUCCESS --> [*]
    FAILED --> [*]
    REFUNDED --> [*]
    CANCELLED --> [*]
```

**Запрещено** `UNKNOWN → FAILED` только по таймауту. Для неопределённых результатов — сверка с провайдером.

## 6. QR-парсеры и интерфейсы провайдеров

### QR-парсеры (модульные)
`PromptPayParser`, `QRISParser`, `AlipayParser`, `GenericEMVParser` (+ новые позже). Каждый возвращает унифицированную структуру:

`qr_type`, `country`, `payment_network`, `merchant_id`, `merchant_name`, `currency`, `amount`, `raw_payload`, `supported`, `provider_route`.

Различать **Merchant / P2P / Static / Dynamic** QR. В MVP — только **Merchant QR**. Не генерировать реквизиты и не подменять QR — передавать провайдеру оригинальный payload.

### Единый интерфейс провайдера
`BasePaymentProvider` с методами:
`create_payment()`, `get_payment_status()`, `cancel_payment()`, `refund_payment()`, `verify_webhook()`, `get_exchange_rate()`, `check_qr_support()`.

Адаптеры: `ProviderThailand`, `ProviderChina`, `ProviderVietnam`, `ProviderIndonesia`. Бизнес-логика не привязана к конкретному шлюзу.

### Источник рублей
Интерфейс `PaymentFundingAdapter` (СБП или иной разрешённый партнёром способ) с тестовой реализацией. Не списывать с банковских счетов самостоятельно; не делать собственный кошелёк в MVP.

## 7. Риски и открытые вопросы

### Риски
- Реальные шлюзы требуют договоров, KYC/AML, PCI DSS, санкционные и трансграничные юр. ограничения — блокер для этапов 6/7; MVP на Mock Provider.
- Источник рублей — только через `PaymentFundingAdapter` и то, что фактически даёт партнёр.
- Наценка и мин/макс суммы — параметры конфига/админки; согласовать с юристом/партнёром перед продом.
- Камера в Telegram WebView (iOS/Android) — ограничения браузерных API.
- Порты хоста: чужой проект держит `8000`/`5432` — WayPay использует `8000` (backend) и `5433` (db); при конфликте менять `BACKEND_PORT`.
- Название: ТЗ — «TravelPay», бренд в коде — WayPay; финальное имя решить до прод-релиза.

### Открытые вопросы для реальной интеграции
**Юр./комплаенс**
- Юридическая модель приёма платежей и расчётов с партнёром в каждой юрисдикции?
- Требования KYC/AML и санкционные ограничения для трансграничных платежей?
- Допустим ли конкретный источник рублей (СБП/иное) для компании и целевой аудитории?

**API провайдера**
- Какие эндпоинты и формат подписи (create/status/cancel/refund/webhook)?
- Какие типы QR поддерживаются по каждой сети (merchant/static/dynamic)?
- Мин/макс суммы, валюты, лимиты?
- Комиссии провайдера и источник/частота обновления курса?
- Webhook: формат, подпись, повторная доставка, идемпотентность?
- Sandbox-доступ и тестовые данные?

**Маршруты**
- Подтверждена ли совместимость: PromptPay (TH), Alipay (CN), QRIS (ID), Вьетнам?
