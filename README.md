# FinTrack — Personal Budget Tracker

مشروع من جزئين مستقلين:

```
FinTrack/
├── frontend/   ← واجهة React (CRA)         → بتتنشر على Vercel
└── backend/    ← REST API (Node، بدون مكتبات) → بيتنشر على Vercel كمان (أو Render)
```

تسجيل الدخول بيتم عن طريق **Firebase Auth** من الفرونت مباشرة، والـ API بيخزّن العمليات (`/mydata`) بس.

---

## 1) التشغيل على جهازك

محتاج Node 18 أو أحدث. افتح **تيرمينالين**:

```bash
# تيرمينال 1 — الباك اند (بورت 3200)
cd backend
npm start

# تيرمينال 2 — الفرونت (بورت 3000)
cd frontend
npm install
npm start
```

اختبار الباك اند (اختياري): `cd backend && npm test`

---

## 2) النشر على Vercel (مشروعين منفصلين)

ارفع الفولدر كله على GitHub، وبعدين اعمل **مشروعين** على Vercel من نفس الريبو:

### أ) الباك اند الأول
1. **Add New → Project** → اختار الريبو.
2. **Root Directory** = `backend`
3. Framework Preset = **Other**، وسيب باقي الإعدادات زي ما هي → **Deploy**.
4. افتح `https://<اسم-الباك-اند>.vercel.app/mydata` — لازم تشوف العمليات (JSON).

### ب) الفرونت بعدين
1. **Add New → Project** → نفس الريبو.
2. **Root Directory** = `frontend` (الـ Framework هيتعرف تلقائي: Create React App).
3. **Environment Variables** ضيف:
   - `REACT_APP_API_URL` = `https://<اسم-الباك-اند>.vercel.app` (من غير `/` في الآخر)
4. **Deploy**.

> ⚠️ متغيرات `REACT_APP_*` بتتحط في الكود وقت الـ build. لو غيّرتها بعد النشر لازم **Redeploy**.

### ج) Firebase (مهم عشان تسجيل الدخول يشتغل)
Firebase Console → **Authentication → Settings → Authorized domains** → **Add domain** → ضيف دومين الفرونت على Vercel (`xxx.vercel.app`). من غيرها هيطلع خطأ `auth/unauthorized-domain`.

---

## 3) ⚠️ ملحوظة مهمة عن تخزين الداتا

الباك اند بيخزّن العمليات في ملف `db.json`.
- **محلياً وعلى سيرفر عادي (Render / Railway / VPS):** الملف بيتحدّث ويتحفظ.
- **على Vercel:** الملفات للقراءة فقط، فالـ API بيكتب في مساحة مؤقتة (`/tmp`). يعني أي عملية بتضيفها **بتفضل شغالة لحد ما Vercel يعيد تشغيل الـ function** (بعد فترة خمول مثلاً) وبعدها الداتا بترجع للبيانات الأولية اللي في `db.json`.

ده مناسب للـ **demo والبورتفوليو**. لو عايز داتا دايمة لمستخدمين حقيقيين لازم قاعدة بيانات (MongoDB Atlas أو Supabase أو Firestore).

### متغيرات اختيارية للباك اند
| المتغير | الاستخدام |
|---|---|
| `ALLOWED_ORIGIN` | يقيّد الـ CORS على دومين الفرونت بس، مثلاً `https://my-app.vercel.app` (الافتراضي `*`) |
| `DB_FILE` | مسار ملف الداتا (افتراضي `db.json`) |
| `PORT` | بورت السيرفر (افتراضي `3200`) |

---

## 4) لو ظهرت مشكلة على Vercel

| الخطأ | الحل |
|---|---|
| `Treating warnings as errors because process.env.CI = true` | اتحلّت: الكود نضيف من تحذيرات ESLint، و`vercel.json` بيبني بـ `CI=false`. |
| `404 NOT_FOUND` لما تعمل Refresh على صفحة غير الرئيسية | اتحلّت بـ `rewrites` في `frontend/vercel.json`. |
| الصفحة بتفتح بس **الداتا فاضية** / `Failed to fetch` / `localhost:3200` في الـ Network | ضبط `REACT_APP_API_URL` ناقص أو غلط → صححه ثم **Redeploy**. |
| `blocked by CORS policy` | الباك اند بيسمح لكل الدومينات افتراضياً؛ لو ضبطت `ALLOWED_ORIGIN` اتأكد إنه نفس دومين الفرونت بالظبط (من غير `/` في الآخر). |
| `Mixed Content` | لازم `REACT_APP_API_URL` يبدأ بـ `https://` مش `http://`. |
| `auth/unauthorized-domain` | ضيف دومين Vercel في Firebase (الخطوة ج فوق). |
| `Module not found: Can't resolve './Something'` | Vercel على Linux وحساس لحالة الحروف (`Table` ≠ `table`). اكتب الـ import بنفس اسم الملف بالظبط. |
| `ERESOLVE unable to resolve dependency tree` | في Vercel: Settings → Build & Development → **Install Command** → فعّل Override واكتب `npm install --legacy-peer-deps` ثم Redeploy. |

لو الخطأ مش في الجدول، ابعت نص الـ **Build Logs** (آخر 30 سطر) وهنلاقي السبب.
