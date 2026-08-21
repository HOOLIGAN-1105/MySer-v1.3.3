/**
 * Модуль управления клиентами
 *
 * @package MySer
 */

(function($) {
    'use strict';

    // Состояние
    let currentPage = 1;
    let totalPages = 1;

    // ========== Загрузка списка ==========
    function loadClients(page = 1) {
        currentPage = page;
        const search = document.getElementById('clients-search').value || '';

        $.ajax({
            url: myser_ajax.ajaxurl,
            type: 'POST',
            data: {
                action: 'myser_get_clients',
                nonce: myser_ajax.nonce,
                page: page,
                per_page: 20,
                search: search
            },
            dataType: 'json',
            cache: false
        }).done(function(response) {
            if (response.success) {
                renderTable(response.data);
                renderPagination(response.data);
            } else {
                alert('Ошибка: ' + (response.data?.message || 'Неизвестная ошибка'));
            }
        }).fail(function() {
            alert('Ошибка соединения с сервером');
        });
    }

    function renderTable(data) {
        const tbody = document.getElementById('clients-tbody');
        let html = '';

        if (!data.items || data.items.length === 0) {
            html = '<tr><td colspan="10">Нет клиентов</td></tr>';
        } else {
            data.items.forEach(function(c) {
                // Статус и цвет
                let statusText, statusColor;
                if (c.status === 'permanent') {
                    statusText = 'Постоянный';
                    statusColor = '#FF8C00';
                } else if (c.status === 'regular') {
                    statusText = 'Регулярный';
                    statusColor = '#20B2AA';
                } else {
                    statusText = 'Новый';
                    statusColor = '#4169E1';
                }

                const adequacyLabel = c.is_problem_client == 1 ? '⚠️ Проблемный' : '✅ Адекватный';
                html += `<tr>
                    <td>${c.id}</td>
                    <td>${c.last_name || '—'}</td>
                    <td>${c.first_name || '—'}</td>
                    <td>${c.phone || '—'}</td>
                    <td>${c.other_phone || '—'}</td>
                    <td><span style="color: ${statusColor}; font-weight: bold;">${statusText}</span></td>
                    <td>${c.service_discount_percent || 0}%</td>
                    <td>${c.order_count || 0}</td>
                    <td>${adequacyLabel}</td>
                    <td>
                        <button class="button button-small" onclick="MySerClients.openModal(${c.id})">✏️</button>
                        <button class="button button-small" onclick="MySerClients.deleteClient(${c.id})" style="color:red;">❌</button>
                    </td>
                </tr>`;
            });
        }
        tbody.innerHTML = html;
        document.getElementById('clients-total-info').innerHTML = 'Всего: ' + (data.total || 0);
    }

    function renderPagination(data) {
        totalPages = data.pages || 1;
        const container = document.getElementById('clients-pagination');
        let html = `<span>Страница ${currentPage} из ${totalPages}</span>`;

        for (let i = 1; i <= Math.min(totalPages, 10); i++) {
            html += `<button class="button button-small" onclick="MySerClients.loadPage(${i})" ${i === currentPage ? 'disabled' : ''}>${i}</button>`;
        }
        container.innerHTML = html;
    }

    // ========== Модальное окно ==========
    function openModal(id = null) {
        // Сбрасываем поиск при открытии
        document.getElementById('clients-search').value = '';
        document.getElementById('client-modal-overlay').style.display = 'flex';

        if (id) {
            document.getElementById('client-modal-title').textContent = '✏️ Редактировать клиента';
            document.getElementById('client-edit-id').value = id;

            $.ajax({
                url: myser_ajax.ajaxurl,
                type: 'POST',
                data: {
                    action: 'myser_get_client',
                    nonce: myser_ajax.nonce,
                    client_id: id
                },
                dataType: 'json',
                cache: false
            }).done(function(response) {
                if (response.success) {
                    const c = response.data;
                    document.getElementById('client-type').value = c.client_type || 'person';
                    document.getElementById('client-last-name').value = c.last_name || '';
                    document.getElementById('client-first-name').value = c.first_name || '';
                    document.getElementById('client-middle-name').value = c.middle_name || '';
                    document.getElementById('client-company').value = c.company_name || '';
                    document.getElementById('client-legal-form').value = c.legal_form || '';
                    document.getElementById('client-phone').value = c.phone || '';
                    document.getElementById('client-other-phone').value = c.other_phone || '';
                    document.getElementById('client-email').value = c.email || '';
                    document.getElementById('client-city').value = c.city || '';
                    document.getElementById('client-street').value = c.street || '';
                    document.getElementById('client-house').value = c.house || '';
                    document.getElementById('client-problem').checked = c.is_problem_client == 1;
                    document.getElementById('client-discount').value = c.service_discount_percent || 0;
                    document.getElementById('client-notes').value = c.notes || '';
                    toggleFields();
                }
            });
        } else {
            document.getElementById('client-modal-title').textContent = '+ Добавить клиента';
            document.getElementById('client-edit-id').value = '';
            document.getElementById('client-type').value = 'person';
            document.getElementById('client-last-name').value = '';
            document.getElementById('client-first-name').value = '';
            document.getElementById('client-middle-name').value = '';
            document.getElementById('client-company').value = '';
            document.getElementById('client-legal-form').value = '';
            document.getElementById('client-phone').value = '';
            document.getElementById('client-other-phone').value = '';
            document.getElementById('client-email').value = '';
            document.getElementById('client-city').value = '';
            document.getElementById('client-street').value = '';
            document.getElementById('client-house').value = '';
            document.getElementById('client-problem').checked = false;
            document.getElementById('client-discount').value = 0;
            document.getElementById('client-notes').value = '';
            toggleFields();
        }
    }

    function closeModal() {
        document.getElementById('client-modal-overlay').style.display = 'none';
    }

    // ========== Переключение полей ==========
    function toggleFields() {
        const type = document.getElementById('client-type').value;
        document.getElementById('client-person-name').style.display = type === 'person' ? 'grid' : 'none';
        document.getElementById('client-company-name').style.display = type === 'company' ? 'grid' : 'none';
    }

    // ========== Сохранение ==========
    function saveClient() {
        const id = document.getElementById('client-edit-id').value;
        const clientType = document.getElementById('client-type').value;
        const firstName = document.getElementById('client-first-name').value.trim();
        const lastName = document.getElementById('client-last-name').value.trim();
        const middleName = document.getElementById('client-middle-name').value.trim();
        const companyName = document.getElementById('client-company').value.trim();
        const legalForm = document.getElementById('client-legal-form').value;
        const phone = document.getElementById('client-phone').value.trim();
        const otherPhone = document.getElementById('client-other-phone').value.trim();
        const email = document.getElementById('client-email').value.trim();
        const city = document.getElementById('client-city').value.trim();
        const street = document.getElementById('client-street').value.trim();
        const house = document.getElementById('client-house').value.trim();
        const isProblem = document.getElementById('client-problem').checked ? 1 : 0;
        const discount = parseFloat(document.getElementById('client-discount').value) || 0;
        const notes = document.getElementById('client-notes').value.trim();

        if (!firstName && clientType === 'person') {
            alert('Имя обязательно для заполнения');
            return;
        }
        if (!companyName && clientType === 'company') {
            alert('Название компании обязательно для заполнения');
            return;
        }

        const data = {
            action: 'myser_save_client',
            nonce: myser_ajax.nonce,
            client_type: clientType,
            first_name: firstName,
            last_name: lastName,
            middle_name: middleName,
            company_name: companyName,
            legal_form: legalForm,
            phone: phone,
            other_phone: otherPhone,
            email: email,
            city: city,
            street: street,
            house: house,
            is_problem_client: isProblem,
            service_discount_percent: discount,
            notes: notes
        };
        if (id) data.id = id;

        $.ajax({
            url: myser_ajax.ajaxurl,
            type: 'POST',
            data: data,
            dataType: 'json',
            cache: false
        }).done(function(response) {
            if (response.success) {
                showMyserToast(response.data.message || 'Клиент сохранён', 'success');
                closeModal();
                // Сбрасываем поиск и перезагружаем первую страницу
                document.getElementById('clients-search').value = '';
                loadClients(1);
            } else {
                alert('Ошибка: ' + (response.data?.message || 'Неизвестная ошибка'));
            }
        }).fail(function() {
            alert('Ошибка соединения с сервером');
        });
    }

    // ========== Удаление ==========
    function deleteClient(id) {
        if (!confirm('Удалить клиента?')) return;

        $.ajax({
            url: myser_ajax.ajaxurl,
            type: 'POST',
            data: {
                action: 'myser_delete_client',
                nonce: myser_ajax.nonce,
                client_id: id
            },
            dataType: 'json',
            cache: false
        }).done(function(response) {
            if (response.success) {
                showMyserToast(response.data.message || 'Клиент удалён', 'success');
                loadClients(currentPage);
            } else {
                alert('Ошибка: ' + (response.data?.message || 'Неизвестная ошибка'));
            }
        });
    }

    // ========== Экспорт публичного API ==========
    window.MySerClients = {
        loadPage: loadClients,
        openModal: openModal,
        closeModal: closeModal,
        saveClient: saveClient,
        deleteClient: deleteClient,
        toggleFields: toggleFields
    };

    // ========== Инициализация ==========
    $(document).ready(function() {
        loadClients(1);

        // Кнопка "Добавить"
        document.getElementById('add-client-btn').addEventListener('click', function() {
            openModal();
        });

        // Закрытие по клику на оверлей
        document.getElementById('client-modal-overlay').addEventListener('click', function(e) {
            if (e.target === this) closeModal();
        });

        // Поиск по Enter
        document.getElementById('clients-search').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                loadClients(1);
            }
        });

        // Кнопка "Найти"
        document.querySelector('#clients-page-search-btn')?.addEventListener('click', function() {
            loadClients(1);
        });

        // Кнопка "Сбросить"
        document.querySelector('#clients-page-reset-btn')?.addEventListener('click', function() {
            document.getElementById('clients-search').value = '';
            loadClients(1);
        });

        // Переключение типа клиента
        document.getElementById('client-type').addEventListener('change', toggleFields);

        // Кнопка сохранения в модалке
        document.querySelector('#client-modal-overlay .button-primary')?.addEventListener('click', saveClient);
    });

})(jQuery);