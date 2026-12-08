# Administratori și invitații

Contul creat prin `POST /api/setup/admin` primește rolurile `SuperAdmin` și `Administrator`. Rolul `Administrator` păstrează accesul la funcționalitățile existente. Doar un Super Admin activ poate lista administratorii și trimite invitații din pagina `/admins`.

Aplicați migrările înainte de pornire. Migrarea `20261026130000_SuperAdmin` promovează administratorul existent dacă există exact unul. Dacă există mai mulți, operatorul trebuie să aleagă explicit contul principal și să îi atribuie rolul `SuperAdmin` în `AspNetUserRoles`; migrarea nu alege automat. După promovare este necesară reautentificarea pentru actualizarea cookie-ului.

Configurați următoarele variabile pe server (parola SMTP se păstrează în secret store / variabile de mediu, nu în repository):

```text
Email__SmtpHost=smtp.example.com
Email__SmtpPort=587
Email__From=erp@example.com
Email__Username=erp@example.com
Email__Password=<secret>
AdminInvitations__FrontendUrl=https://erp.example.com
```

SMTP folosește STARTTLS. FrontendUrl trebuie să fie adresa HTTP sau HTTPS a aplicației, de exemplu `http://localhost:5174` pentru dezvoltare locală. Serverul frontend trebuie să servească aplicația SPA și pentru `/accept-invitation`.

Super Adminul introduce adresa destinatarului în pagina Administratori. Se creează un cont inactiv, fără parolă și fără roluri. Invitația folosește tokenurile protejate Identity, cu durata implicită de 24 de ore. La acceptare, destinatarul setează parola, e-mailul este confirmat și contul primește doar `Administrator`. Acceptarea este unică; linkurile expirate sau deja folosite sunt respinse. Retrimiterea către același cont în așteptare invalidează linkul precedent. Conturile existente cu parolă sau roluri nu pot fi modificate prin invitație.

Endpointuri: `GET /api/admins`, `POST /api/admins/invitations` cu `{ "email": "..." }`, `POST /api/admins/invitations/accept` cu `{ "email": "...", "token": "...", "password": "..." }`. Operațiunile POST necesită token CSRF, inclusiv acceptarea anonimă. Interfața îl obține automat.

Păstrați cheile ASP.NET Data Protection între restarturi și partajați-le între instanțe, astfel încât invitațiile să rămână verificabile. Evitați înregistrarea parametrilor linkului de invitație în logurile proxy / analytics.

Verificare cu SQL Server și SMTP de test: creați contul inițial; verificați cele două roluri; invitați o adresă nouă; verificați că nu se poate autentifica înainte de acceptare; acceptați și autentificați-vă ca Admin; verificați răspunsul 403 la invitare cu acest cont. Verificați refolosirea linkului, parola invalidă, retrimiterea și respingerea linkului precedent, apoi indisponibilitatea SMTP.
