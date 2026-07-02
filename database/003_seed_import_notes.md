# Data Migration & Staff Provisioning Notes

## 1. Importing the existing 125 rows (`Escalation_Tracker_Chandan.csv`)

Do **not** import the CSV directly with a raw `COPY` — several columns need
transformation first:

| Source CSV column | Target column | Transformation needed |
|---|---|---|
| `Case Received on Date`, `Case Resolved on Date`, `Fixed Date`, `Added On` | `date` columns | Convert `DD/MM/YYYY` text → ISO `YYYY-MM-DD` |
| `Closure Time (days)` | *(dropped)* | Not imported — it's a generated column now, recomputed automatically |
| `S.No` | *(dropped)* | Replaced by the database's own `id` identity column |
| `Last Modified` | *(dropped)* | Replaced by `updated_at`, maintained automatically |
| blank dates (e.g. row 10, no `Case Resolved on Date`) | `null` | Empty string → `NULL`, not `''` |

Recommended approach for Module 2 (data import tooling): a small Node/Python
script using `papaparse`/`pandas` that:
1. Parses the CSV.
2. Converts dates with `dayjs(str, 'DD/MM/YYYY')`.
3. Maps `Source of Escalation` free text like `"Lenovo India Services | Vinil Raj"`
   into `source_of_escalation` as-is (kept as a single descriptive field for now;
   a follow-up normalization into a separate `contacts` table can be proposed
   once you confirm whether that name is a fixed set of internal contacts or
   free text).
4. Inserts via the Supabase service-role key **from a trusted server script only**
   — never from the browser — since it bypasses RLS.

This script will be delivered in Module 2 alongside the CRUD API, once the
schema is confirmed and the first admin account exists.

## 2. Provisioning your 10 staff accounts

Because there is no Azure AD/Entra ID available, accounts are created and
owned inside Supabase Auth — you (or one designated admin) create each
person's login, they never share a password with each other or with any
third-party system:

1. In the Supabase Dashboard → Authentication → Users → **Add User**, create
   one entry per staff member with their work email and a temporary password.
2. Insert a matching row into `public.staff` with the same `id` (the UUID
   Supabase generates), their `full_name`, and `role` (`admin` for you /
   team lead, `agent` for the other 9).
3. Ask each person to log in once and change their password immediately
   (Module 1's login page includes a "change password" path — see README).

Module 2 will add a proper in-app **Admin → Staff Management** screen so this
no longer requires touching the Supabase dashboard directly.
