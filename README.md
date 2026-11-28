# Ondore — complete store system

Ondore now contains a connected e-commerce website, Django API, MySQL schema, customer order history and a protected business dashboard.

```
OndoreSystem/
├── frontend/   Storefront, checkout, order history and business dashboard
├── backend/    Django API and business operations
└── database/   MySQL schema plus the starting catalogue
```

## First-time setup

1. For a new setup, run `database/ondore_database.sql` once in MySQL Workbench. It creates the database, all required tables, 11 browsing categories, and all 36 current products.

   If your shop database already exists and has orders or customer data, do **not** run the full seed again. Run `database/catalogue_update.sql` instead. It adds the expanded categories and all newly supplied products without deleting existing orders or customers.

2. Set up the backend.

   ```powershell
   cd backend
   py -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   Copy-Item .env.example .env
   ```

   In `.env`, enter the real MySQL username and password. The project uses
   PyMySQL, so Windows setup does not require a C++ compiler.

3. Create the business administrator. This stores a secure password hash in the same `users` table used by the store.

   ```powershell
   py manage.py create_ondore_admin --name "Ondore Admin" --email "you@example.com"
   ```

4. Start the complete site.

   ```powershell
   py manage.py runserver
   ```

   Open [http://127.0.0.1:8000](http://127.0.0.1:8000). The frontend and API are served together, so no separate Live Server is needed.

## Daily business workflow

1. Open [http://127.0.0.1:8000/admin.html](http://127.0.0.1:8000/admin.html).
2. Sign in with the administrator account created above.
3. Use **New product** to add products, including name, price, stock, category, image path and description.
4. Use **Edit** to update pricing or inventory. **Remove** safely hides a product from shoppers while keeping past order history intact.
5. In **Recent orders**, change the status from pending through delivery as the order progresses.

The dashboard session expires after eight hours. The public site only displays products marked live and in-stock status is checked again when an order is placed.

## Customer features

- Auto-changing hero banners, card entrance animation, offer banner and horizontal featured-product controls.
- Search, category browsing, product details, cart and wishlist.
- Customer registration/sign-in, database-backed checkout, stock reduction and order confirmation.
- **My orders** page with current delivery status and order history.
- Database-backed newsletter, contact and custom-sourcing forms.

## Important deployment notes

- `DJANGO_DEBUG` must be `False` in production. Use a strong unique `DJANGO_SECRET_KEY` and set `DJANGO_ALLOWED_HOSTS` to the production domain.
- The included frontend file serving is intended for local development. Deploy static files through a production web server or CDN.
- Back up the MySQL database before importing the schema again: the SQL file intentionally drops and rebuilds the Ondore tables for a clean install.
