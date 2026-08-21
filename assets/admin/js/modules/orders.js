// ========== Orders Module ==========

(function($) {
    'use strict';

    let currentPage = 1;
    const perPage = 20;

    // ========== Загрузка заказов ==========

    function loadOrders(page) {
        page = page || 1;
        currentPage = page;
        
        const data = {
            action: 'myser_get_orders',
            nonce: myser_ajax.nonce,
            page: page,
            per_page: perPage,
            search: $('#myser-search').val(),
            status_id: $('#myser-status-filter').val(),
            date_from: $('#myser-date-from').val(),
            date_to: $('#myser-date-to').val()
        };
        
        $('#myser-orders-body').html('<tr><td colspan="7">Загрузка...</td></tr>');
        
        $.post(myser_ajax.ajaxurl, data, function(response) {
            if (response.success) {
                const items = response.data.items || [];
                const total = response.data.total || 0;
                let html = '';
                
                if (items.length === 0) {
                    html = '<tr><td colspan="7">Нет заказов</td></tr>';
                } else {
                    $.each(items, function(i, order) {
                        const statusColor = order.status_color || '#ccc';
                        const statusName = order.status_name || '—';
                        html += '<tr>';
                        html += '<td><a href="?page=myser-orders&action=edit&id=' + order.id + '">' + (order.doc_number || '—') + '</a></td>';
                        html += '<td>' + (order.doc_date || '—') + '</td>';
                        html += '<td>' + (order.client_name || '—') + '</td>';
                        html += '<td>' + (order.device_model || '—') + '</td>';
                        html += '<td><span style="background:' + statusColor + ';padding:2px 8px;border-radius:3px;color:#fff;">' + statusName + '</span></td>';
                        html += '<td>' + (order.grand_total || '0') + '</td>';
                        html += '<td><button class="button button-small myser-edit-order" data-id="' + order.id + '">Редактировать</button> <button class="button button-small myser-delete-order" data-id="' + order.id + '">Удалить</button></td>';
                        html += '</tr>';
                    });
                }
                
                $('#myser-orders-body').html(html);
                
                const totalPages = Math.ceil(total / perPage);
                let pagHtml = '';
                if (totalPages > 1) {
                    for (let i = 1; i <= totalPages; i++) {
                        pagHtml += '<button class="button" data-page="' + i + '" ' + (i === page ? 'disabled' : '') + '>' + i + '</button>';
                    }
                    pagHtml += ' <span style="margin-left:10px;">Всего: ' + total + '</span>';
                } else {
                    pagHtml = '<span>Всего: ' + total + '</span>';
                }
                $('#myser-orders-pagination').html(pagHtml);
                
                // Обработчики пагинации
                $('#myser-orders-pagination button').on('click', function() {
                    loadOrders($(this).data('page'));
                });
            } else {
                $('#myser-orders-body').html('<tr><td colspan="7">Ошибка загрузки: ' + (response.data.message || '') + '</td></tr>');
            }
        }).fail(function() {
            $('#myser-orders-body').html('<tr><td colspan="7">Ошибка соединения</td></tr>');
        });
    }

    // ========== Модальное окно для заказов ==========

    window.myser_open_order_modal = function(id) {
        // Если модалка ещё не создана — создаём
        if (!$('#myser-order-modal-overlay').length) {
            createOrderModal();
        }
        
        const overlay = $('#myser-order-modal-overlay');
        overlay.show();
        
        if (id) {
            // Редактирование
            $('#myser-order-modal-title').text('✏️ Редактировать заказ');
            $('#myser-order-edit-id').val(id);
            
            $.post(myser_ajax.ajaxurl, {
                action: 'myser_get_order',
                nonce: myser_ajax.nonce,
                order_id: id
            }, function(response) {
                if (response.success) {
                    const order = response.data;
                    $('#myser-order-client-id').val(order.client_id || '');
                    $('#myser-order-doc-number').val(order.doc_number || '');
                    $('#myser-order-doc-date').val(order.doc_date || '');
                    $('#myser-order-device-type').val(order.device_type || '');
                    $('#myser-order-device-manufacturer').val(order.device_manufacturer || '');
                    $('#myser-order-device-model').val(order.device_model || '');
                    $('#myser-order-device-serial').val(order.device_serial || '');
                    $('#myser-order-complaint').val(order.client_complaint || '');
                    $('#myser-order-status').val(order.status_id || '');
                    $('#myser-order-grand-total').val(order.grand_total || '0');
                } else {
                    alert('Ошибка загрузки: ' + (response.data.message || 'Неизвестная ошибка'));
                    myser_close_order_modal();
                }
            });
        } else {
            // Добавление
            $('#myser-order-modal-title').text('➕ Добавить заказ');
            $('#myser-order-edit-id').val('');
            $('#myser-order-client-id').val('');
            $('#myser-order-doc-number').val('');
            $('#myser-order-doc-date').val('');
            $('#myser-order-device-type').val('');
            $('#myser-order-device-manufacturer').val('');
            $('#myser-order-device-model').val('');
            $('#myser-order-device-serial').val('');
            $('#myser-order-complaint').val('');
            $('#myser-order-status').val('');
            $('#myser-order-grand-total').val('0');
        }
    };

    window.myser_close_order_modal = function() {
        $('#myser-order-modal-overlay').hide();
    };

    function createOrderModal() {
        const modalHtml = `
            <div id="myser-order-modal-overlay" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); z-index:100000; justify-content:center; align-items:center;">
                <div style="background:#fff; border-radius:8px; padding:25px; width:650px; max-width:95%; max-height:90vh; overflow-y:auto; box-shadow:0 4px 20px rgba(0,0,0,0.3);">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                        <h3 id="myser-order-modal-title" style="margin:0;">➕ Добавить заказ</h3>
                        <span onclick="myser_close_order_modal()" style="cursor:pointer; font-size:24px; line-height:1;">&times;</span>
                    </div>
                    
                    <input type="hidden" id="myser-order-edit-id" value="">
                    
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:15px; margin-bottom:15px;">
                        <div>
                            <label style="display:block; margin-bottom:5px; font-weight:600;">Клиент ID</label>
                            <input type="number" id="myser-order-client-id" style="width:100%; padding:8px; border:1px solid #ddd; border-radius:4px;">
                        </div>
                        <div>
                            <label style="display:block; margin-bottom:5px; font-weight:600;">Номер заказа</label>
                            <input type="text" id="myser-order-doc-number" style="width:100%; padding:8px; border:1px solid #ddd; border-radius:4px;" placeholder="Автоматически">
                        </div>
                    </div>
                    
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:15px; margin-bottom:15px;">
                        <div>
                            <label style="display:block; margin-bottom:5px; font-weight:600;">Дата документа</label>
                            <input type="date" id="myser-order-doc-date" style="width:100%; padding:8px; border:1px solid #ddd; border-radius:4px;">
                        </div>
                        <div>
                            <label style="display:block; margin-bottom:5px; font-weight:600;">Статус</label>
                            <select id="myser-order-status" style="width:100%; padding:8px; border:1px solid #ddd; border-radius:4px;">
                                <option value="">Выберите статус</option>
                                <?php
                                global $wpdb;
                                $statuses = $wpdb->get_results("SELECT id, name FROM {$wpdb->prefix}myser_statuses ORDER BY sort_order");
                                foreach ($statuses as $s) {
                                    echo '<option value="'.esc_attr($s->id).'">'.esc_html($s->name).'</option>';
                                }
                                ?>
                            </select>
                        </div>
                    </div>
                    
                    <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:15px; margin-bottom:15px;">
                        <div>
                            <label style="display:block; margin-bottom:5px; font-weight:600;">Тип устройства</label>
                            <input type="text" id="myser-order-device-type" style="width:100%; padding:8px; border:1px solid #ddd; border-radius:4px;" placeholder="Ноутбук">
                        </div>
                        <div>
                            <label style="display:block; margin-bottom:5px; font-weight:600;">Производитель</label>
                            <input type="text" id="myser-order-device-manufacturer" style="width:100%; padding:8px; border:1px solid #ddd; border-radius:4px;" placeholder="Apple">
                        </div>
                        <div>
                            <label style="display:block; margin-bottom:5px; font-weight:600;">Модель</label>
                            <input type="text" id="myser-order-device-model" style="width:100%; padding:8px; border:1px solid #ddd; border-radius:4px;" placeholder="MacBook Pro">
                        </div>
                    </div>
                    
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:15px; margin-bottom:15px;">
                        <div>
                            <label style="display:block; margin-bottom:5px; font-weight:600;">Серийный номер</label>
                            <input type="text" id="myser-order-device-serial" style="width:100%; padding:8px; border:1px solid #ddd; border-radius:4px;" placeholder="SN123456">
                        </div>
                        <div>
                            <label style="display:block; margin-bottom:5px; font-weight:600;">Общая сумма</label>
                            <input type="number" step="0.01" id="myser-order-grand-total" style="width:100%; padding:8px; border:1px solid #ddd; border-radius:4px;" placeholder="0.00">
                        </div>
                    </div>
                    
                    <div style="margin-bottom:15px;">
                        <label style="display:block; margin-bottom:5px; font-weight:600;">Жалоба клиента</label>
                        <textarea id="myser-order-complaint" style="width:100%; padding:8px; border:1px solid #ddd; border-radius:4px; min-height:60px;" placeholder="Описание проблемы..."></textarea>
                    </div>
                    
                    <div style="display:flex; gap:10px; justify-content:flex-end;">
                        <button class="button" onclick="myser_close_order_modal()">Отмена</button>
                        <button class="button button-primary" id="myser-order-save-btn">Сохранить</button>
                    </div>
                </div>
            </div>
        `;
        $('body').append(modalHtml);
        
        // Обработчик сохранения
        $('#myser-order-save-btn').on('click', function() {
            const id = $('#myser-order-edit-id').val();
            const data = {
                action: 'myser_save_order',
                nonce: myser_ajax.nonce,
                client_id: $('#myser-order-client-id').val(),
                doc_number: $('#myser-order-doc-number').val(),
                doc_date: $('#myser-order-doc-date').val(),
                device_type: $('#myser-order-device-type').val(),
                device_manufacturer: $('#myser-order-device-manufacturer').val(),
                device_model: $('#myser-order-device-model').val(),
                device_serial: $('#myser-order-device-serial').val(),
                client_complaint: $('#myser-order-complaint').val(),
                status_id: $('#myser-order-status').val(),
                grand_total: $('#myser-order-grand-total').val()
            };
            if (id) data.id = id;
            
            const $btn = $(this);
            $btn.prop('disabled', true).text('Сохранение...');
            
            $.post(myser_ajax.ajaxurl, data, function(response) {
                if (response.success) {
                    myser_close_order_modal();
                    loadOrders(currentPage);
                    showMyserToast('Заказ сохранён', 'success');
                } else {
                    alert('Ошибка: ' + (response.data.message || 'Неизвестная ошибка'));
                }
                $btn.prop('disabled', false).text('Сохранить');
            }).fail(function() {
                alert('Ошибка соединения с сервером');
                $btn.prop('disabled', false).text('Сохранить');
            });
        });
        
        // Закрытие по клику на оверлей
        $('#myser-order-modal-overlay').on('click', function(e) {
            if (e.target === this) {
                myser_close_order_modal();
            }
        });
        
        // Enter для сохранения
        $('#myser-order-modal-overlay input, #myser-order-modal-overlay select, #myser-order-modal-overlay textarea').on('keypress', function(e) {
            if (e.which === 13 && !$(this).is('textarea')) {
                e.preventDefault();
                $('#myser-order-save-btn').click();
            }
        });
    }

    // ========== Удаление заказа ==========

    $(document).on('click', '.myser-delete-order', function(e) {
        e.preventDefault();
        const id = $(this).data('id');
        if (!confirm('Удалить заказ №' + id + '?')) return;
        const row = $(this).closest('tr');
        
        $.post(myser_ajax.ajaxurl, {
            action: 'myser_delete_order',
            nonce: myser_ajax.nonce,
            order_id: id
        }, function(response) {
            if (response.success) {
                row.fadeOut();
                showMyserToast('Заказ удалён', 'success');
                // Обновляем пагинацию и общее количество
                setTimeout(function() { loadOrders(currentPage); }, 500);
            } else {
                alert('Ошибка: ' + (response.data.message || 'Неизвестная ошибка'));
            }
        }).fail(function() {
            alert('Ошибка соединения с сервером');
        });
    });

    // ========== Редактирование заказа ==========

    $(document).on('click', '.myser-edit-order', function(e) {
        e.preventDefault();
        const id = $(this).data('id');
        window.myser_open_order_modal(id);
    });

    // ========== Применение фильтров ==========

    $('#myser-apply-filters').on('click', function() {
        loadOrders(1);
    });

    // Enter в поиске
    $('#myser-search').on('keypress', function(e) {
        if (e.which === 13) {
            loadOrders(1);
        }
    });

    // ========== Инициализация ==========

    $(document).ready(function() {
        loadOrders(1);
    });

})(jQuery);