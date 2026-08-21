# Аналитический отчёт MySer — Структура базы данных и связи

**Версия:** 1.3.2
**Дата:** 2026-08-21
**Таблиц:** 15
**Префикс по умолчанию:** wp_myser_

---

## Содержание

1. Общая схема
2. Таблицы и связи
3. Справочники
4. Связующие таблицы
5. Индексы
6. Триггеры и автоматическое обновление

---

## 1. Общая схема

### Ядро (субъекты)
- myser_subjects — универсальная таблица для всех субъектов (клиенты, сотрудники, заказы)
- myser_subject_roles — роли субъектов

### Основные сущности
- myser_clients — клиенты (ссылаются на субъекты)
- myser_staff — сотрудники (ссылаются на субъекты)
- myser_orders — заказы (ссылаются на клиентов и субъектов)
- myser_departments — подразделения

### Связующие таблицы (многие-ко-многим)
- myser_order_services — услуги в заказе
- myser_order_stock — товары в заказе
- myser_staff_salary_grids — назначения зарплатных сеток сотрудникам

### Справочники
- myser_statuses — статусы заказов
- myser_services — услуги
- myser_items — товары/запчасти
- myser_roles — роли
- myser_work_status — статусы работы
- myser_salary_grids — зарплатные сетки
- myser_brands — бренды
- myser_devices — типы устройств
- myser_components — комплектующие

---

## 2. Таблицы и связи

### 2.1. myser_subjects
**Универсальная таблица субъектов.**

Поля:
- id INT(11) UNSIGNED PRIMARY KEY AUTO_INCREMENT
- subject_type VARCHAR(50) NOT NULL — тип субъекта (client, staff, order)
- last_name VARCHAR(100) NOT NULL
- first_name VARCHAR(100) NOT NULL
- middle_name VARCHAR(100) DEFAULT NULL
- display_name VARCHAR(255) DEFAULT NULL
- short_name VARCHAR(100) DEFAULT NULL
- full_name_without_lastname VARCHAR(255) DEFAULT NULL
- company_name VARCHAR(255) DEFAULT NULL
- number_int INT(11) DEFAULT NULL
- number_float VARCHAR(50) DEFAULT NULL
- birth_date DATE DEFAULT NULL
- email VARCHAR(255) DEFAULT NULL
- mobile_phone VARCHAR(30) DEFAULT NULL
- work_phone VARCHAR(30) DEFAULT NULL
- home_phone VARCHAR(30) DEFAULT NULL
- registration_address TEXT DEFAULT NULL
- real_address TEXT DEFAULT NULL
- passport TEXT DEFAULT NULL
- tax_id VARCHAR(50) DEFAULT NULL
- snils VARCHAR(50) DEFAULT NULL
- notes TEXT DEFAULT NULL
- created_at DATETIME DEFAULT CURRENT_TIMESTAMP
- updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

**Индексы:**
- PRIMARY KEY (id)
- KEY subject_type (subject_type)
- KEY last_name (last_name)
- KEY email (email)
- KEY mobile_phone (mobile_phone)

**Связи:**
- subject_id → myser_clients.subject_id
- subject_id → myser_staff.subject_id
- subject_id → myser_orders.subject_id
- subject_id → myser_subject_roles.subject_id

---

### 2.2. myser_subject_roles
**Роли субъектов (многие-ко-многим).**

Поля:
- id INT(11) UNSIGNED PRIMARY KEY AUTO_INCREMENT
- subject_id INT(11) UNSIGNED NOT NULL — ссылка на myser_subjects.id
- role VARCHAR(50) NOT NULL
- is_active TINYINT(1) DEFAULT 1
- assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP
- created_at DATETIME DEFAULT CURRENT_TIMESTAMP
- updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

**Индексы:**
- PRIMARY KEY (id)
- UNIQUE KEY subject_role (subject_id, role)
- KEY role (role)
- KEY is_active (is_active)

**Связи:**
- subject_id → myser_subjects.id (CASCADE)

---

### 2.3. myser_clients
**Таблица клиентов.**

Поля:
- id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT
- last_name VARCHAR(100) NOT NULL
- first_name VARCHAR(100) NOT NULL
- middle_name VARCHAR(100) DEFAULT NULL
- phone VARCHAR(50) DEFAULT NULL
- other_phone VARCHAR(50) DEFAULT NULL — дополнительный телефон
- email VARCHAR(255) DEFAULT NULL
- address TEXT DEFAULT NULL
- type VARCHAR(50) DEFAULT 'individual' — individual/company
- order_count INT UNSIGNED DEFAULT 0 — счётчик заказов
- is_problem_client TINYINT(1) DEFAULT 0 — 0=адекватный, 1=проблемный
- notes TEXT DEFAULT NULL
- subject_id INT UNSIGNED DEFAULT NULL — ссылка на myser_subjects.id
- extra_data LONGTEXT DEFAULT NULL — JSON с личными и юр. данными
- created_at DATETIME DEFAULT CURRENT_TIMESTAMP
- updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

**Индексы:**
- PRIMARY KEY (id)
- KEY subject_id (subject_id) — через связь с субъектами

**Связи:**
- subject_id → myser_subjects.id
- id → myser_orders.client_id

---

### 2.4. myser_staff
**Таблица сотрудников.**

Поля:
- id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT
- staff_name VARCHAR(255) NOT NULL — полное ФИО
- staff_short_name VARCHAR(100) DEFAULT NULL — краткое имя
- use_in_schedule TINYINT(1) DEFAULT 1
- mobile_phone VARCHAR(50) DEFAULT NULL
- work_phone VARCHAR(50) DEFAULT NULL
- home_phone VARCHAR(50) DEFAULT NULL
- birth_day DATE DEFAULT NULL
- email VARCHAR(255) DEFAULT NULL
- work_start_date DATE DEFAULT NULL
- staff_position VARCHAR(100) DEFAULT NULL
- specialization VARCHAR(255) DEFAULT NULL
- department VARCHAR(100) DEFAULT NULL — JSON-массив ID подразделений
- work_status VARCHAR(50) DEFAULT NULL — ссылка на myser_work_status.name
- company VARCHAR(100) DEFAULT NULL
- branch VARCHAR(100) DEFAULT NULL
- supervisor_id INT UNSIGNED DEFAULT NULL — руководитель
- tabel_number VARCHAR(50) DEFAULT NULL
- passport TEXT DEFAULT NULL
- registration_address TEXT DEFAULT NULL
- real_address TEXT DEFAULT NULL
- family_status VARCHAR(50) DEFAULT NULL
- kids TINYINT UNSIGNED DEFAULT 0
- car VARCHAR(100) DEFAULT NULL
- driving_licence VARCHAR(100) DEFAULT NULL
- notes TEXT DEFAULT NULL
- salary DECIMAL(12,2) DEFAULT 0.00
- percent_service DECIMAL(5,2) DEFAULT 0.00
- percent_products DECIMAL(5,2) DEFAULT 0.00
- subject_id INT UNSIGNED DEFAULT NULL — ссылка на myser_subjects.id
- subject_roles VARCHAR(500) DEFAULT NULL — роли через запятую
- extra_data LONGTEXT DEFAULT NULL — JSON с личными и юр. данными
- created_at DATETIME DEFAULT CURRENT_TIMESTAMP
- updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

**Индексы:**
- PRIMARY KEY (id)
- INDEX idx_staff_name (staff_name(100))
- INDEX idx_email (email)
- INDEX idx_supervisor (supervisor_id)

**Связи:**
- subject_id → myser_subjects.id
- department → JSON-массив ID из myser_departments
- work_status → myser_work_status.name
- supervisor_id → myser_staff.id (самореференция)
- staff_id → myser_staff_salary_grids.staff_id

---

### 2.5. myser_orders
**Таблица заказов.**

Поля:
- id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT
- doc_number VARCHAR(100) DEFAULT NULL — номер документа
- doc_date DATETIME DEFAULT NULL — дата документа
- client_id INT UNSIGNED NOT NULL — ссылка на myser_clients.id
- device_type VARCHAR(100) DEFAULT NULL
- device_manufacturer VARCHAR(100) DEFAULT NULL
- device_model VARCHAR(100) DEFAULT NULL
- device_serial VARCHAR(100) DEFAULT NULL
- client_complaint TEXT DEFAULT NULL — жалоба клиента
- status_id INT UNSIGNED DEFAULT 1 — ссылка на myser_statuses.id
- grand_total DECIMAL(12,2) DEFAULT 0.00
- subject_id INT UNSIGNED DEFAULT NULL — ссылка на myser_subjects.id
- created_at DATETIME DEFAULT CURRENT_TIMESTAMP
- updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

**Индексы:**
- PRIMARY KEY (id)
- INDEX idx_client (client_id)
- INDEX idx_status (status_id)
- INDEX idx_doc_number (doc_number)

**Связи:**
- client_id → myser_clients.id
- status_id → myser_statuses.id
- subject_id → myser_subjects.id
- id → myser_order_services.order_id
- id → myser_order_stock.order_id

---

### 2.6. myser_departments
**Таблица подразделений.**

Поля:
- id INT(11) UNSIGNED PRIMARY KEY AUTO_INCREMENT
- short_name VARCHAR(100) NOT NULL — краткое название
- full_name VARCHAR(500) DEFAULT NULL — полное наименование
- order_prefix VARCHAR(10) DEFAULT NULL — префикс номера заказа
- city VARCHAR(100) DEFAULT NULL
- address TEXT DEFAULT NULL — юридический адрес
- address_fact TEXT DEFAULT NULL — фактический адрес
- work_phone VARCHAR(50) DEFAULT NULL
- email VARCHAR(255) DEFAULT NULL
- staff_count INT(11) NOT NULL DEFAULT 0
- inn VARCHAR(20) DEFAULT NULL
- kpp VARCHAR(20) DEFAULT NULL
- ogrn VARCHAR(30) DEFAULT NULL
- okpo VARCHAR(30) DEFAULT NULL
- okvd VARCHAR(100) DEFAULT NULL
- bank_account VARCHAR(50) DEFAULT NULL
- bank_name VARCHAR(255) DEFAULT NULL
- bank_corr VARCHAR(50) DEFAULT NULL
- bank_bic VARCHAR(20) DEFAULT NULL
- accountant VARCHAR(255) DEFAULT NULL
- director VARCHAR(255) DEFAULT NULL
- director_full VARCHAR(500) DEFAULT NULL — ФИО руководителя полностью
- director_position VARCHAR(255) DEFAULT NULL
- director_vlice VARCHAR(255) DEFAULT NULL — действует на основании
- director_dobased VARCHAR(255) DEFAULT NULL — на основании документа
- notes TEXT DEFAULT NULL
- status TINYINT(1) DEFAULT 1 — 1=активно, 0=неактивно
- is_default TINYINT(1) DEFAULT 0 — 1=головное подразделение по умолчанию
- logo VARCHAR(500) DEFAULT NULL — логотип подразделения
- stamp VARCHAR(500) DEFAULT NULL — печать подразделения
- created_at DATETIME DEFAULT CURRENT_TIMESTAMP
- updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

**Индексы:**
- PRIMARY KEY (id)

**Связи:**
- id → JSON-массив department в myser_staff

---

## 3. Справочники

### 3.1. myser_statuses
**Статусы заказов.**

- id INT(11) UNSIGNED PRIMARY KEY AUTO_INCREMENT
- name VARCHAR(50) NOT NULL UNIQUE
- color VARCHAR(20) DEFAULT NULL
- sort_order INT(11) DEFAULT 0

---

### 3.2. myser_services
**Каталог услуг.**

- id INT(11) UNSIGNED PRIMARY KEY AUTO_INCREMENT
- name VARCHAR(255) NOT NULL
- description TEXT DEFAULT NULL
- price DECIMAL(12,2) DEFAULT 0.00
- category VARCHAR(100) DEFAULT NULL
- sort_order INT(11) DEFAULT 0

---

### 3.3. myser_items
**Каталог товаров/запчастей.**

- id INT(11) UNSIGNED PRIMARY KEY AUTO_INCREMENT
- name VARCHAR(255) NOT NULL
- sku VARCHAR(100) DEFAULT NULL
- description TEXT DEFAULT NULL
- price DECIMAL(12,2) DEFAULT 0.00
- quantity INT(11) DEFAULT 0
- sort_order INT(11) DEFAULT 0

---

### 3.4. myser_roles
**Справочник ролей.**

- id INT(11) UNSIGNED PRIMARY KEY AUTO_INCREMENT
- name VARCHAR(50) NOT NULL UNIQUE
- sort_order INT(11) DEFAULT 0

Начальные данные: Администратор, Менеджер, Техник, Сотрудник, Мастер, Тех.инженер, IT-инженер, Бухгалтерия, Склад, Руководитель.

---

### 3.5. myser_work_status
**Справочник статусов работы сотрудников.**

- id INT(11) UNSIGNED PRIMARY KEY AUTO_INCREMENT
- name VARCHAR(50) NOT NULL UNIQUE
- sort_order INT(11) DEFAULT 0

Начальные данные: Работает, На больничном, Уволен, Отпуск, Командировка.

---

### 3.6. myser_salary_grids
**Зарплатные сетки.**

- id INT(11) UNSIGNED PRIMARY KEY AUTO_INCREMENT
- name VARCHAR(255) NOT NULL
- percent DECIMAL(5,2) NOT NULL DEFAULT 0.00
- sort_order INT(11) DEFAULT 0
- created_at DATETIME DEFAULT CURRENT_TIMESTAMP
- updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

---

### 3.7. myser_brands
**Справочник брендов.**

- id INT(11) UNSIGNED PRIMARY KEY AUTO_INCREMENT
- name VARCHAR(100) NOT NULL UNIQUE
- description TEXT
- sort_order INT(11) DEFAULT 0
- created_at DATETIME DEFAULT CURRENT_TIMESTAMP
- updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

Начальные данные: 100+ популярных брендов электроники.

---

### 3.8. myser_devices
**Справочник типов устройств.**

- id INT(11) UNSIGNED PRIMARY KEY AUTO_INCREMENT
- name VARCHAR(100) NOT NULL UNIQUE
- description TEXT
- sort_order INT(11) DEFAULT 0
- created_at DATETIME DEFAULT CURRENT_TIMESTAMP
- updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

Начальные данные: 70+ типов устройств от аэрогриля до яйцеварки.

---

### 3.9. myser_components
**Справочник комплектующих.**

- id INT(11) UNSIGNED PRIMARY KEY AUTO_INCREMENT
- name VARCHAR(100) NOT NULL UNIQUE
- description TEXT
- sort_order INT(11) DEFAULT 0
- created_at DATETIME DEFAULT CURRENT_TIMESTAMP
- updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

Начальные данные: Аппарат, Сет.шнур, ПДУ, Ножка(и), Внешние крепления, З/У, Упаковка, Гарантийный талон, Инструкция.

---

## 4. Связующие таблицы

### 4.1. myser_order_services
**Услуги в заказе (многие-ко-многим).**

- id INT(11) UNSIGNED PRIMARY KEY AUTO_INCREMENT
- order_id INT(11) UNSIGNED NOT NULL — ссылка на myser_orders.id
- service_id INT(11) UNSIGNED NOT NULL — ссылка на myser_services.id
- quantity INT(11) DEFAULT 1
- price DECIMAL(12,2) DEFAULT 0.00
- total DECIMAL(12,2) DEFAULT 0.00
- created_at DATETIME DEFAULT CURRENT_TIMESTAMP

**Индексы:**
- KEY order_id (order_id)
- KEY service_id (service_id)

---

### 4.2. myser_order_stock
**Товары в заказе (многие-ко-многим).**

- id INT(11) UNSIGNED PRIMARY KEY AUTO_INCREMENT
- order_id INT(11) UNSIGNED NOT NULL — ссылка на myser_orders.id
- item_id INT(11) UNSIGNED NOT NULL — ссылка на myser_items.id
- quantity INT(11) DEFAULT 1
- price DECIMAL(12,2) DEFAULT 0.00
- total DECIMAL(12,2) DEFAULT 0.00
- created_at DATETIME DEFAULT CURRENT_TIMESTAMP

**Индексы:**
- KEY order_id (order_id)
- KEY item_id (item_id)

---

### 4.3. myser_staff_salary_grids
**Назначения зарплатных сеток сотрудникам (многие-ко-многим).**

- id INT(11) UNSIGNED PRIMARY KEY AUTO_INCREMENT
- staff_id INT(11) UNSIGNED NOT NULL — ссылка на myser_staff.id
- grid_id INT(11) UNSIGNED NOT NULL — ссылка на myser_salary_grids.id
- condition_type VARCHAR(50) DEFAULT 'custom'
- condition_value VARCHAR(100) DEFAULT NULL
- custom_percent DECIMAL(5,2) DEFAULT NULL
- created_at DATETIME DEFAULT CURRENT_TIMESTAMP
- updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

**Индексы:**
- KEY staff_id (staff_id)
- KEY grid_id (grid_id)

---

## 5. Индексы

### Сводка индексов для быстрого поиска

| Таблица | Индекс | Поля |
|---------|--------|------|
| myser_orders | idx_client | client_id |
| myser_orders | idx_status | status_id |
| myser_orders | idx_doc_number | doc_number |
| myser_staff | idx_staff_name | staff_name(100) |
| myser_staff | idx_email | email |
| myser_staff | idx_supervisor | supervisor_id |
| myser_subjects | subject_type | subject_type |
| myser_subjects | last_name | last_name |
| myser_subjects | email | email |
| myser_subjects | mobile_phone | mobile_phone |
| myser_subject_roles | subject_role | subject_id, role (UNIQUE) |
| myser_subject_roles | role | role |
| myser_subject_roles | is_active | is_active |

---

## 6. Триггеры и автоматическое обновление

### Автоматическое обновление времени
Все таблицы с полями created_at и updated_at используют:
- created_at DEFAULT CURRENT_TIMESTAMP
- updated_at DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

### Подсчёт сотрудников в подразделениях
Поле staff_count в myser_departments обновляется через:
- JSON_CONTAINS на staff.department
- Метод update_department_staff_counts() в Ajax_Handler
- Вызывается при сохранении сотрудника (create/update)

---

**Конец отчёта**

**Дата создания:** 2026-08-21