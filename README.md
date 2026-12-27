# Badar Group: Maareynta Deymaha (GitHub + Supabase)

## A. Supabase
1. New project (ha isticmaalin mid system kale ku shaqeeyo).
2. SQL Editor: ku dhaji dhammaan `schema.sql` > Run.
3. Authentication > Users > Add user (Auto Confirm User): 4 akoon (adiga iyo 3 user).
4. Authentication > Sign In / Providers: DAMI "Allow new users to sign up".
5. SQL Editor, ku beddel email-yada dhabta ah, kadib Run:

```sql
update public.profiles set role='admin' where email='adiga@example.com';
update public.profiles set role='user'  where email in ('user1@example.com','user2@example.com','user3@example.com');
```

## B. config.js
Ku buuji Project URL iyo publishable (anon) key. Marna ha gelin secret / service_role.

## C. GitHub
1. New repository, soo geli dhammaan faylasha ZIP-ka (marka hore fur), Commit.
2. Settings > Pages > Deploy from a branch > main / (root) > Save.
3. Link: https://AKOONKAAGA.github.io/MAGACA-REPO/

## D. Users-ka
Link-ga u dir. Chrome ama Edge ku fur, riix "Ku shub app ahaan", email iyo password ku gal.

## Xusuus
- Qof shaqada ka tagay: Authentication > Users > tirtir, ama `update public.profiles set role='pending' where email='...';`
- Internet la'aan wax lama kaydin karo.
- Qorshaha free: mashruuca wuu hakan karaa haddii aan la isticmaalin 7 maalmood; backup otomaatig ah ma leh. Toddobaad kasta: Settings > Soo deji backup.
- Faylka backup-ka ha gelin GitHub.
