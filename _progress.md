# Задача: прототип админки StudyMe (для Заремы)

Цель: показать Зареме живую админку → закрыть сделку (база 70К / полная 110К ₸).

## План
1. [x] Supabase: таблицы sm_leads/sm_ref_links/sm_visits/sm_admins + RLS (проект epc-progress-hub, миграция studyme_admin_tables)
2. [ ] admin-app/: React+Vite (база /admin/), вкладки Панель/Заявки/Ссылки — по образцу portfolio-app
3. [ ] Лендинг: форма → sm_leads, захват ?ref= → sm_visits (WhatsApp остаётся)
4. [ ] Сборка admin-app → /admin/, vercel.json (SPA rewrite)
5. [ ] Деплой Vercel (проект studyme-demo) + снять SSO-защиту
6. [ ] E2E-проверка + демо-данные (реф-ссылки, заявки)

## Решения
- БД: epc-progress-hub (kvhzixsmbqaoxdkofdbi), префикс sm_, зеркало pf_* (та же auth, админ karina.group2023@gmail.com)
- Админка брендирована под StudyMe (#0f2b4c + #ff8a4c)
