# MixWallet — الملف التقني (Technology Stack)

> **قرار واجهة مُحدَّث — 2026-11-23:** اعتماد Filament 5 + Livewire 4 بدل React + Inertia كواجهة أساسية. أي ذكر لاحق في هذا الملف لـReact أوInertia أوshadcn/ui أوTypeScript Transformer باعتبارها اختيارات أساسية يُقرأ كسجل تاريخي فقط، والقرار الأحدث في القسم 18 هو المرجع الحالي.

**الإصدار:** 0.4  
**الحالة:** تم اعتماد Filament 5 كأساس الواجهة؛ بدأ الانتقال إلى التنفيذ الفعلي  
**المشروع:** MixWallet

---

## 1. تقنيات الواجهة الخلفية (Backend)

|التقنية|الاستخدام|
|---|---|
|PHP 8.4+|لغة البرمجة|
|Laravel 13.x|إطار العمل الأساسي (الإصدار المعتمد)|
|MySQL 8 / InnoDB|قاعدة البيانات الرئيسية|
|Eloquent ORM|التعامل مع قاعدة البيانات|
|Laravel Policies|الصلاحيات والتحكم في الوصول|
|Laravel Form Requests|التحقق من صحة المدخلات|
|Spatie Laravel Data v4 (مبدئيًا ^4.23)|كائنات البيانات وعقود تبادل البيانات|

### الهيكل المعماري

سنستخدم أسلوب Modular Monolith، بحيث يظل التطبيق مشروع Laravel واحدًا ووحدة نشر واحدة.

المبادئ المعتمدة:

- الالتزام بالهيكل التقليدي لـ Laravel.
    
- عدم فرض مجلد `Domains` دون حاجة فعلية.
    
- استخدام Actions لتنفيذ العمليات المهمة في النظام.
    
- استخدام Data Objects لتعريف البيانات المتبادلة بوضوح.
    
- استخدام Models للتعامل مع قاعدة البيانات والعلاقات.
    
- استخدام Services عند وجود منطق مشترك أو تنسيق عمليات يستحق الفصل.
    
- استخدام Events وListeners لفصل العمليات المرتبطة ببعضها.
    
- استخدام Jobs للعمليات الخلفية عند دعم الاستضافة لها.
    

الهدف هو بناء تطبيق واضح وسهل الصيانة دون إضافة طبقات أو تعقيدات غير ضرورية.

---

## 2. تقنيات الواجهة (Application UI)

| التقنية | الاستخدام |
|---|---|
| Filament 5 | إطار بناء واجهة التطبيق، النماذج، الجداول، الإجراءات، الإشعارات والـWidgets |
| Livewire 4 | التفاعل الديناميكي وربط الواجهة بسلوك Laravel |
| Tailwind CSS 4.1+ | التنسيق ونظام التصميم |
| Vite | بناء وتجهيز ملفات الواجهة والأصول |

### أسلوب بناء الواجهة

- Filament 5 هو الأساس الموحد لواجهة MixWallet، وليس مجرد لوحة إدارة جانبية.
- تُبنى الشاشات باستخدام Filament Resources وPages وWidgets وActions بحسب طبيعة كل شاشة.
- نخصص الـTheme والـComponents والـLayouts لتقديم تجربة SaaS تجارية تحمل هوية MixWallet، ولا نعتمد الشكل الافتراضي دون مراجعة.
- نبدأ بمكونات Filament الأصلية، ولا نبني بدائل مخصصة إلا عند وجود احتياج UX واضح.
- يمكن إضافة Custom Pages أوواجهات JavaScript مخصصة عند الحاجة الفعلية، دون إدخال React كطبقة أساسية أو إنشاء Frontend منفصل.
- يدعم التصميم العربية RTL والإنجليزية LTR، والوضعين الفاتح والداكن، والتصميم المتجاوب.
- تظل قواعد الأعمال والحسابات المالية داخل Laravel، ولا تُنقل إلى مكونات الواجهة.

### نظام التصميم الخاص بـ MixWallet

سننشئ Theme ونظام تصميم يحددان الألوان والخطوط والمسافات والحواف والظلال والحدود وحالات التفاعل، مع توحيد عرض الأرقام المالية والعملات وحالات المعاملات والأرصدة.

### تخصيص التجارب المتخصصة

إذا ظهرت شاشة تتطلب تفاعلًا أوتصورًا بصريًا لا يناسب مكونات Filament، نبدأ بتقييم Custom Page أوWidget أوLivewire component أوJavaScript مخصص. لا نضيف React أوإطار واجهة آخر إلا بقرار منفصل مبني على حاجة مثبتة.

## 3. عقود البيانات داخل Laravel

سنستخدم **Spatie Laravel Data v4** لتعريف Data Objects وعقود البيانات داخل طبقة Laravel، حيث يفيد ذلك في توحيد المدخلات والمخرجات والتحقق من أنواع البيانات.

- لا نرسل Eloquent Models مباشرة إلى طبقات العرض عند الحاجة إلى عقد بيانات واضح.
- تظل Data Objects مستقلة عن Filament وعن طريقة عرض الصفحة.
- لا نعتمد Spatie Laravel TypeScript Transformer كجزء من الـMVP بعد إلغاء React + Inertia كأساس للواجهة.
- يعاد تقييم توليد TypeScript فقط إذا أُضيفت واجهة TypeScript فعلية تحتاج عقودًا مشتركة.

توثيق Laravel Data: https://spatie.be/docs/laravel-data/v4

## 4. معمارية التطبيق (Application Architecture)

### الأسلوب المعماري

**Modular Monolith**

سيكون لدينا تطبيق Laravel واحد، وقاعدة بيانات واحدة، ووحدة نشر واحدة.

سنقسم الوظائف إلى أجزاء منظمة دون الحاجة إلى فصلها إلى خدمات مستقلة.

الأجزاء الوظيفية الأولية:

- لوحة التحكم.
    
- المصادر المالية.
    
- الملاك.
    
- المحافظ.
    
- المعاملات.
    
- الأهداف.
    
- التصنيفات.
    
- التوزيع اليدوي الاختياري للإيرادات على Owners وWallets، دون قواعد أو نسب افتراضية.
    
- المستحقات.
    
- الديون.
    
- التسويات المالية.
    
- التقارير.
    
- الإعدادات.
    

### تنفيذ العمليات

سنستخدم Actions للعمليات المهمة التي تمثل سلوكًا واضحًا في النظام.

أمثلة:

- `CreateTransactionAction`
    
- `TransferMoneyAction`
    
- `AllocateMoneyAction`
    
- `FundGoalAction`
    
- `SpendFromGoalAction`
    
- `ReconcileFinancialSourceAction`
    

تكون الـ Actions مسؤولة عن تنسيق التحقق من الصلاحيات، وتنفيذ العمليات، والتعامل مع قاعدة البيانات، والتأثيرات المحاسبية عند الحاجة.

---

## 5. قاعدة البيانات وسلامة العمليات المالية

|التقنية أو الأسلوب|الاستخدام|
|---|---|
|MySQL / InnoDB|تخزين البيانات|
|Laravel DB Transactions|ضمان تنفيذ العمليات كوحدة واحدة|
|Database Constraints|ضمان العلاقات والقيود|
|Row Locking|منع تعارض العمليات المتزامنة|
|Integer Minor Units|تخزين المبالغ دون أخطاء الكسور العشرية|

### القواعد المالية

- عدم استخدام Floating Point لتخزين الأموال.
    
- اعتماد القيد المزدوج للأحداث المالية المرحلة.
    
- عدم تعديل القيود المحاسبية بعد ترحيلها.
    
- تصحيح الأخطاء عن طريق القيود العكسية والتسويات.
    
- التحويلات المالية ليست دخلًا أو مصروفًا.
    
- تمويل الأهداف ليس مصروفًا.
    
- تحصيل المستحقات لا يؤدي إلى تسجيل الإيراد مرتين.
    
- سداد أصل الدين ليس مصروفًا تلقائيًا.
    
- يجب تنفيذ الترحيل المحاسبي والتغييرات المرتبطة بالتوزيع داخل معاملة قاعدة بيانات واحدة عند الحاجة.
    

---

## 6. الأحداث والعمليات الخلفية

الاختيارات الأولية:

- Laravel Events وListeners.
    
- Laravel Jobs عند الحاجة إلى التنفيذ غير المتزامن.
    
- Database Queue إذا كانت الاستضافة تدعمها بشكل مناسب.
    
- Laravel Scheduler من خلال Cron.
    

لن نستخدم Full Event Sourcing في المرحلة الأولى.

يمكن إضافة Outbox Pattern لاحقًا عند الحاجة إلى ضمان تسليم الأحداث المهمة بين قاعدة البيانات والعمليات الخارجية.

Redis ليس شرطًا لتشغيل النسخة الأولى.

---

## 7. تسجيل الدخول والأمان

الاعتماد الأولي سيكون على:

- نظام المصادقة المدمج في Laravel.
    
- Session-based Authentication لواجهة Filament وLivewire.
    
- Laravel Policies للتحكم في الوصول إلى مساحات العمل والموارد.
    
- حماية CSRF.
    
- التحقق من المدخلات داخل الخادم.
    
- تخزين كلمات المرور باستخدام آليات التجزئة الآمنة.
    
- عزل بيانات مساحات العمل عن بعضها.
    

لن نضيف حلول مصادقة خارجية في Web MVP؛ نستخدم آليات Laravel المدمجة. يمكن إعادة التقييم فقط إذا ظهر احتياج فعلي لتطبيق موبايل أو API خارجية.

---

## 8. النشر والاستضافة

**الاستضافة المستهدفة:** Hostinger Shared Hosting.

القيود المتوقعة:

- عدم توفر Root Access.
    
- عدم ضمان إمكانية تشغيل Background Workers بشكل دائم.
    
- عدم ضمان توفر Redis.
    
- عدم ضمان دعم Docker.
    
- توفر MySQL.
    
- ضرورة التحقق من إصدارات PHP وComposer والإمكانات المتاحة.
    

### أسلوب النشر

1. تطوير التطبيق محليًا.
    
2. تثبيت الاعتماديات وتشغيل الاختبارات.
    
3. بناء ملفات الواجهة باستخدام Vite.
    
4. رفع كود التطبيق والملفات الناتجة عن البناء.
    
5. ضبط متغيرات البيئة الخاصة بالإنتاج.
    
6. تنفيذ Database Migrations.
    
7. إعداد Cron لتشغيل Laravel Scheduler ومعالجة الطوابير عند دعمها.
    
8. التحقق من النسخ الاحتياطي وإمكانية استعادة البيانات.
    

سيتم تجهيز ملفات الواجهة قبل النشر، ولن نعتمد على تشغيل Node.js SSR بشكل دائم.

---

## 9. أدوات التطوير والاختبار

|الأداة|الاستخدام|
|---|---|
|Composer|إدارة اعتماديات PHP|
|NPM|إدارة اعتماديات الواجهة|
|Vite|بناء ملفات الواجهة|
|Pest 5|اختبارات Backend (Unit / Feature / Financial / Integration)|
|Livewire 4|التفاعل الديناميكي للواجهة|
|Git|إدارة الإصدارات|
|Laravel Pint|تنسيق كود PHP|

يمكن استخدام Docker في بيئة التطوير المحلية إذا كان مفيدًا، لكنه ليس شرطًا للاستضافة.

---

## 10. تقنيات مؤجلة

لن نعتمد التقنيات التالية في المرحلة الأولى:

- PrimeReact.
    
- Nuxt.
    
- Redis.
    
- Microservices.
    
- Full Event Sourcing.
    
- Elasticsearch.
    
- Kubernetes.
    
- تشغيل Node.js SSR بشكل دائم.
    
- فصل الواجهة الأمامية والخلفية إلى تطبيقين مستقلين.
    

يمكن إعادة تقييم أي منها عندما تظهر حاجة فعلية تبرر إضافتها.

---

## 11. الملخص النهائي للتقنيات

```
Backend
├── PHP 8.4+
├── Laravel 13.x
├── MySQL 8 / InnoDB
├── Eloquent ORM
├── Laravel Policies
├── Laravel Form Requests
└── Spatie Laravel Data v4

Frontend
├── Filament 5
├── Livewire 4
├── Tailwind CSS 4.1+
└── Vite

Architecture
├── Modular Monolith
├── Actions
├── Data Objects
├── Events / Listeners
├── Jobs عند الحاجة
└── Database Transactions

Infrastructure
├── Hostinger Shared Hosting
├── MySQL
├── Cron
└── Vite Production Build

Testing
├── Pest
├── Laravel Pint
└── Laravel Feature / Unit Testing
```

## القرار السابق للواجهة — 2026-11-22 (مستبدل)

كان القرار السابق React + TypeScript + Inertia.js مع shadcn/ui وBase UI وTailwind CSS 4 وLucide React. تم استبدال هذا القرار صراحةً بالاعتماد الأحدث المسجل في القسم 18 بتاريخ 2026-11-23. يُحتفظ بهذا القسم للتاريخ فقط ولا يمثل الـStack الحالي.

## 12. عقود بيانات Wallet بعد تحديث النموذج المالي

يجب أن يعكس `WalletData` نموذج Wallet المعتمد، ولا يقتصر على الاسم والرصيد فقط.

الحقول المتوقعة عند اكتمال تصميم العلاقات:

- `id`
- `name`
- `type` من Backed PHP Enum: `general | project | purpose | other`
- `ownerId` للمالك الذي تتبعه المحفظة
- `projectId` اختياري عند تخصيص المحفظة لمشروع
- `currency`
- `balance`
- `reservedBalance`
- `freeBalance`
- ملخص توزيع مصادر تكوين الرصيد، لاستخدامه في Pie Chart.

يجب أن تظل هذه العقود متوافقة مع Spatie Laravel Data v4، وأن تطابق العلاقات والحقول المعتمدة في ملف MixWallet_Full_ERD_and_Tables.md. تُحسم أسماء DTOs النهائية أثناء التنفيذ دون تغيير القرارات الوظيفية.


---

## 13. عقود البيانات بعد فصل Owner وWallet وProject — 2026-11-15

يجب إنشاء Enum منفصل لكل مفهوم:

- `OwnerType`: `person | organization | other`.
- `WalletType`: `general | project | purpose | other`.

لا تستخدم `person` أو `organization` كقيم لـ `WalletType`؛ فهما يصفان Owner.

يجب أن يعكس `WalletData` على الأقل:

- `id`
- `ownerId`
- `name`
- `type`
- `projectId` اختياري
- `currency`
- `balance`
- `reservedBalance`
- `freeBalance`
- ملخص مصادر تكوين الرصيد، لاستخدامه في Pie Chart.

يجب أن يدعم `ProjectData` عرض إجمالي المقبوضات والتوزيعات والمصروفات والمتبقي، سواء كانت أموال المشروع في Project Wallet أو داخل Wallet أخرى مع ربط المعاملات بـ `projectId`.

يجب أن تظل العقود متوافقة مع Spatie Laravel Data v4. لا ترسل Eloquent Models مباشرة إلى طبقة العرض.


---

## 14. اعتماد أساس Backend والمعمارية — 2026-11-22

اعتمد المستخدم الأساس التقني التالي:

- **PHP 8.4+** لغة Backend.
- **Laravel** إطار العمل الأساسي.
- **MySQL 8 / InnoDB** قاعدة البيانات الرئيسية.
- **Modular Monolith** أسلوب المعمارية: تطبيق Laravel واحد، قاعدة بيانات واحدة، ووحدة نشر واحدة.

ويظل الهيكل بسيطًا ومتوافقًا مع أسلوب Laravel المعتاد؛ لا تُفرض طبقات أو مجلدات Domains دون حاجة فعلية.

هذا الاعتماد يحسم الأساس التقني والمعماري فقط. لا يعني اعتماد كل مكتبة مساندة أو حسم إصدار Laravel النهائي أو تفاصيل الاستضافة والـQueues والـScheduler والتخزين والمراقبة والنشر؛ تُراجع هذه النقاط قبل تثبيت الـStack التنفيذي بالكامل.


## 15. اعتماد إصدار Laravel — 2026-11-22

اعتمد المستخدم **Laravel 13.x** إطارًا أساسيًا للـBackend، بدل ترك إصدار Laravel مفتوحًا.

- الحد الأدنى المعتمد للغة PHP يظل PHP 8.4+.
- يظل MySQL 8 / InnoDB قاعدة البيانات الرئيسية.
- يظل الأسلوب المعماري Modular Monolith.
- يجب أن تكون المكتبات المساندة وإصداراتها متوافقة مع Laravel 13 وPHP 8.4.
- يظل التحقق العملي من توافق Hostinger Shared Hosting مع متطلبات Laravel 13 جزءًا من مراجعة الاستضافة، ولا يعني اعتماد الإصدار أن الاستضافة اختُبرت بالفعل.


## 16. قرار سابق: Data Objects وتوليد TypeScript — 2026-11-22 (مستبدل جزئيًا)

اعتمد المستخدم سابقًا:

- **Spatie Laravel Data v4** لتعريف Data Objects وعقود البيانات داخل Laravel. يظل هذا القرار ساريًا.
- **Spatie Laravel TypeScript Transformer v3** لتوليد تعريفات TypeScript من Data Objects. كان هذا مرتبطًا بواجهة React + Inertia السابقة، ولم يعد ضمن اعتماديات الـMVP بعد اعتماد Filament 5.

لا تثبّت TypeScript Transformer في المشروع الحالي ما لم يُعتمد لاحقًا Frontend TypeScript فعلي يحتاج إلى توليد هذه العقود. تظل Data Objects مستقلة عن إطار الواجهة، ويُتحقق من توافق إصدار Spatie Laravel Data مع Laravel 13 وPHP 8.4 عند تثبيته.

مراجع Laravel Data:
- https://spatie.be/docs/laravel-data/v4/requirements
- https://spatie.be/docs/laravel-data/v4/advanced-usage/typescript


## 17. اعتماد أدوات الاختبار وتنسيق PHP — 2026-11-22

اعتمد المستخدم:

- **Pest 5** إطار كتابة وتشغيل اختبارات Backend، فوق PHPUnit.
- **Laravel Pint** أداة تنسيق كود PHP وفق أسلوب Laravel.

### توافق الإصدارات

- Pest 5 يتطلب PHP 8.4+، وهو متوافق مع حد PHP المعتمد للمشروع.
- Laravel 13 يدعم Pest وPHPUnit رسميًا في بيئة الاختبارات.
- Laravel Pint متاح ضمن تطبيقات Laravel الحديثة، ويستخدم تنسيق Laravel الافتراضي.

### طريقة الاستخدام

- تُكتب الاختبارات بصياغة Pest، مع الاستفادة من Laravel testing helpers.
- تكون اختبارات Feature هي الأساس للتحقق من تدفقات التطبيق المتكاملة، مع Unit Tests للمنطق المعزول.
- تُضاف اختبارات مالية للتحقق من القيود المزدوجة، وتطابق الأرصدة، والتزامن، وIdempotency، والعكس.
- يُستخدم Pint لفحص وتنسيق ملفات PHP، ويمكن تشغيله محليًا وفي CI.
- يظل PHPUnit محرك الاختبارات الذي يعتمد عليه Pest؛ لا نحتاج إلى اختيار أحدهما وإلغاء الآخر.

### مراجع
- https://pestphp.com/docs/installation
- https://pestphp.com/docs/support-policy
- https://laravel.com/docs/13.x/testing
- https://laravel.com/docs/13.x/pint

## اعتماد إدارة الاعتماديات — 2026-11-22

- **Composer** هو مدير اعتماديات PHP، مع حفظ الإصدارات المحلولة في `composer.lock`.
- **NPM** هو مدير اعتماديات JavaScript وأصول الواجهة التي تحتاجها Vite وTailwind، مع حفظ الإصدارات المحلولة في `package-lock.json`.
- تُستخدم ملفات Lock لضمان تثبيت نسخ متطابقة قدر الإمكان بين بيئات التطوير والاختبار والإنتاج وCI.
- يستخدم `composer install` و`npm ci` في البيئات التي تعتمد على ملفات Lock، بدل إعادة حل الاعتماديات من الصفر.
- لا توجد حاجة حاليًا إلى مدير اعتماديات بديل أو إضافي مثل Yarn أو pnpm أو Bun.

هذا اعتماد لأدوات إدارة الاعتماديات فقط؛ ولا يعني أن تثبيت الحزم أو إعداد CI قد تم بالفعل.


## 18. قرار Filament 5 — قرار تاريخي مستبدل

في 2026-11-23 سُجل اعتماد Filament 5 + Livewire 4. هذا القرار لم يعد الاختيار الحالي بعد قرار الواجهة الأحدث؛ يُحتفظ به هنا للتاريخ فقط ولا يُستخدم كأساس للتنفيذ.

## 19. اعتماد Vue 3 + Inertia — القرار الحالي

اعتمد المستخدم لاحقًا الاختيارات التالية كأساس واجهة MixWallet:

- **Vue 3 + TypeScript** مع **Inertia.js v3**.
- **shadcn-vue** كأساس مكونات الواجهة القابلة للتخصيص، مع هوية تصميم خاصة بـ MixWallet.
- **Reka UI** كأساس headless للتفاعل وإمكانية الوصول وراء مكونات shadcn-vue.
- **Tailwind CSS 4** لنظام التصميم والتنسيق.
- **Lucide Vue** للأيقونات.
- **TanStack Vue Table** لمنطق وحالة الجداول عند الحاجة، مع server-side filtering/sorting/pagination للبيانات المالية.
- **Laravel Wayfinder** لتوليد TypeScript route/action definitions.
- **Spatie Laravel Data v4** لعقود البيانات وData Objects داخل Laravel.
- **Spatie Laravel TypeScript Transformer v3** لتوليد TypeScript definitions من Spatie Data؛ لا يحل محل Wayfinder.
- **Laravel 13.x + PHP 8.4+ + MySQL 8 / InnoDB** وModular Monolith دون تغيير.

### قواعد تنفيذ الواجهة

- لا تستخدم React أو Next.js أو Filament أو Livewire في MVP.
- لا تعتمد واجهة shadcn-vue كما هي؛ ابنِ MixWallet design identity فوق مكوناتها.
- استخدم Dialog للعمليات القصيرة والتأكيد، وSheet للنماذج الطويلة والتفاصيل الجانبية.
- لا تحمّل آلاف المعاملات إلى المتصفح؛ نفّذ البحث والتصفية والترتيب والترقيم على الخادم.
- Wayfinder مسؤول عن routes/actions؛ TypeScript Transformer مسؤول عن أنواع Spatie Data. لا تفترض أن أحدهما يولد أنواع Models/Inertia Props تلقائيًا.
- لا تغيّر نسخة Wayfinder أو تعتمد خصائص تجريبية دون التحقق من النسخة المثبتة والوثائق الفعلية.

### مطابقة القرار مع حالة المستودع — 2026-12-02

تمت مراجعة ملفات `composer.json` و`composer.lock` و`package.json` و`package-lock.json` وملفات Vite والواجهة:

- الموجود: Laravel 13.44.1، Inertia Laravel 3.8.0، Vue 3.5.46، Inertia Vue 3.11.0، TypeScript 5.9.3، Tailwind CSS 4.3.5، Wayfinder Vite plugin 0.1.11، Spatie Data 4.23.1، TypeScript Transformer 3.3.0، Pest 5.3.7 وPint 1.32.3.
- غير موجود في lockfile وقت المراجعة: shadcn-vue components, Reka UI, TanStack Vue Table, Lucide Vue.
- `composer.json` ما زال يحدد PHP `^8.3` رغم أن خط المشروع المعتمد PHP 8.4+؛ راجع tracker قبل تعديل القيد.
- وجود الحزم في lockfile لا يثبت وحده نجاح تثبيتها أو توافق بيئة الاستضافة.

هذا القسم هو قرار الواجهة الحالي، ويحل محل قرار Filament 5 التاريخي أعلاه.
