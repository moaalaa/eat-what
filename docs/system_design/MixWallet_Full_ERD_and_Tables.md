# MixWallet
## تصميم قاعدة البيانات والعلاقات (ERD)

**Database:** MySQL / InnoDB  
**الحالة:** التصميم البنيوي الموحد؛ المرجع التنفيذي للأقسام 1–16، وسجل القرارات بعد ذلك تاريخ توثيقي.  
**العملة في MVP:** EGP.  
**أولوية القراءة:** عند التعارض، يُعمل بالأقسام 1–16 ثم أحدث قرار وظيفي موثق بعد القسم 17.

---

# 1. قواعد تصميم قاعدة البيانات

1. Workspace واحدة في MVP. تظل مفاتيح `workspace_id` موجودة لضبط سلامة العلاقات والتوسع المستقبلي، دون واجهات تعدد Workspaces.
2. جميع الجداول المالية والمرجعية التابعة تحمل `workspace_id`، وتستخدم مفاتيح أجنبية مركبة أو تحققًا مكافئًا يضمن عدم الربط بين Workspace مختلفة.
3. تخزن المبالغ كأعداد صحيحة `BIGINT` بوحدة العملة الصغرى؛ يمنع استخدام FLOAT/DOUBLE/DECIMAL للحسابات التشغيلية. العملة EGP في MVP.
4. كل Journal Entry متوازن داخل عملة واحدة. لا مقاصة بين عملات مختلفة.
5. الحركات المالية تُسجل وتُرحل فور تأكيد المستخدم؛ لا موافقة مسبقة.
6. الحركة أو القيد المرحّل لا يُعدّل ولا يُحذف. التصحيح بقيد/حركة عكسية مرتبطة بالأصل، ثم تسجيل الحركة الصحيحة عند الحاجة.
7. تُحفظ أوقات `occurred_at` و`posted_at` و`created_at` كلٌ بمعناه؛ الإدخال بتاريخ سابق لا يغير وقت التسجيل.
8. كل عملية مالية وما ينتج عنها من تفاصيل وقيود وتخصيصات تحفظ في Database Transaction واحدة مع Idempotency وقفل السجلات ذات الصلة.
9. **مصدر الحقيقة المحاسبي الوحيد هو Journal Entries/Lines.** جداول Transactions والجداول التابعة تصف الحدث وبياناته التشغيلية؛ لا تُجمع مبالغها مرة أخرى مع Journal Lines.
10. أرصدة Financial Sources تُشتق من Journal Lines على حساب GL الخاص بالمصدر. أرصدة Wallets تُشتق من Journal Lines ذات بُعد Wallet. الحجوزات تُشتق من Goal Movements. لا تجمع الرصيد مع مكوناته.
11. سجلات التوزيع والتخصيص وProvenance لا تنشئ نقدًا ولا دخلًا أو مصروفًا إضافيًا. هي تفاصيل إسناد/تتبع مرتبطة بالحدث، ويجب أن تتطابق مع القيد دون تكرار أثره.
12. لا حذف متسلسل (cascade delete) من الكيانات المرجعية إلى السجلات المالية أو التدقيقية. استخدم الأرشفة/التعطيل.
13. كل جدول يحتوي حالة أو نوعًا محدودًا يستخدم قيمًا معتمدة/Enums في التطبيق وقيود تحقق مناسبة في قاعدة البيانات حيث تدعمها.
14. جميع العلاقات المالية تتضمن العملة وتتحقق من تطابقها مع العملة الأساسية للكيانات المرتبطة.

## حقول وقيود مشتركة

- المفاتيح الأساسية: `id`، مع `workspace_id` في الكيانات التابعة.
- الجداول القابلة للتفعيل: `is_active`. الجداول القابلة للأرشفة: `archived_at`.
- سجلات الأحداث غير القابلة للتعديل: `created_at` و`created_by` عند انطباقهما، ولا يلزمها `updated_at`.
- لا تُضف حقول حالة أو أرشفة إلى جداول Journal Lines أو Audit Logs أو سجلات الأحداث غير القابلة للتعديل.
- استخدم FK مركبًا مثل `(workspace_id, owner_id)` إلى `owners(workspace_id,id)` حيثما أمكن.

# 2. Workspace and Users

## workspaces

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | مساحة العمل الوحيدة في MVP |
| name | VARCHAR(150) | الاسم |
| base_currency | CHAR(3) | EGP |
| timezone | VARCHAR(64) | المنطقة الزمنية |
| is_active | BOOLEAN | الحالة |
| created_at / updated_at | TIMESTAMP | التوقيت |

## users

جدول Laravel الأساسي، مع `is_active` أو `disabled_at` لتعطيل الحساب دون حذفه. تبقى هوية المستخدم وسجلاته محفوظة.

## workspace_members

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| user_id | BIGINT FK | المستخدم |
| is_active | BOOLEAN | حالة العضوية |
| joined_at | TIMESTAMP | تاريخ الانضمام |
| created_at / updated_at | TIMESTAMP | التوقيت |

**Unique:** `workspace_id + user_id`.

## roles / permissions / model_has_roles / model_has_permissions / role_has_permissions

تستخدم حزمة صلاحيات Laravel مع نطاق Workspace. صلاحية إدارة المستخدمين تسمح بتعديل صلاحيات المستخدمين الآخرين وصلاحيات المنفذ نفسه، وتعطيل/إعادة تفعيل حسابات الآخرين، ولا تسمح بتعطيل الحساب الحالي. يمنع تعطيل آخر مسؤول نشط. لا يُحذف المستخدم نهائيًا.

# 3. Parties, Owners and External Parties

## parties

هوية واحدة للشخص أو الجهة، ويمكن أن تحمل أكثر من دور.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| name | VARCHAR(190) | الاسم الحالي |
| party_type | VARCHAR(30) | person / organization / other |
| email | VARCHAR(190) NULL | البريد |
| phone | VARCHAR(50) NULL | الهاتف |
| notes | TEXT NULL | ملاحظات |
| is_active | BOOLEAN | الحالة |
| created_at / updated_at | TIMESTAMP | التوقيت |

## owners

دور داخلي لإسناد الأموال والاستحقاقات، ولا يثبت الملكية القانونية.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| party_id | BIGINT FK | Party |
| is_active | BOOLEAN | الحالة |
| archived_at | TIMESTAMP NULL | الأرشفة |
| created_at / updated_at | TIMESTAMP | التوقيت |

**Unique:** `workspace_id + party_id`.

## external_parties

دور الطرف المقابل في التعاملات والديون والذمم.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| party_id | BIGINT FK | Party |
| is_active | BOOLEAN | الحالة |
| archived_at | TIMESTAMP NULL | الأرشفة |
| created_at / updated_at | TIMESTAMP | التوقيت |

**Unique:** `workspace_id + party_id`. يمكن للـParty نفسها أن تكون Owner وExternal Party دون تكرار الهوية.

# 4. Financial Sources and Wallets

## financial_sources

مكان الاحتفاظ الفعلي بالنقد. كل مصدر يتبع Owner واحدًا، وله حساب GL مستقل واحد.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| owner_id | BIGINT FK | Owner واحد إلزامي |
| ledger_account_id | BIGINT FK UNIQUE | حساب GL مستقل يُنشأ تلقائيًا |
| name | VARCHAR(150) | اسم المصدر |
| type | VARCHAR(30) | bank_account / e_wallet / cash / other |
| currency | CHAR(3) | EGP في MVP |
| bank_name | VARCHAR(120) NULL | اسم البنك |
| bank_last_four | CHAR(4) NULL | آخر 4 أرقام |
| provider_name | VARCHAR(120) NULL | مقدم خدمة المحفظة |
| phone_number | VARCHAR(50) NULL | رقم هاتف المحفظة |
| cash_location | VARCHAR(190) NULL | مكان حفظ النقد |
| other_description | TEXT NULL | وصف النوع الآخر |
| is_active | BOOLEAN | الحالة |
| archived_at | TIMESTAMP NULL | الأرشفة |
| created_at / updated_at | TIMESTAMP | التوقيت |

**قيود:** `type` ثابت بعد الإنشاء. الحقول الإضافية اختيارية وتستخدم وفق النوع. إنشاء المصدر وحساب GL وربطهما Atomic. لا يُؤرشف المصدر قبل وصول Book Balance إلى صفر. لا يمثل `owner_id` اسم صاحب الحساب القانوني؛ بل الإسناد الداخلي المعتمد.

## wallets

محفظة تنظيمية/تحليلية تتبع Owner واحدًا، مستقلة عن Financial Source.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| owner_id | BIGINT FK | Owner |
| project_id | BIGINT NULL FK | مشروع اختياري |
| name | VARCHAR(150) | الاسم |
| type | VARCHAR(30) | general / project / purpose / other |
| currency | CHAR(3) | العملة |
| color | VARCHAR(30) NULL | اللون |
| icon | VARCHAR(60) NULL | الأيقونة |
| is_visible | BOOLEAN | الظهور |
| is_locked | BOOLEAN | منع العمليات الجديدة |
| is_active | BOOLEAN | الحالة |
| archived_at | TIMESTAMP NULL | الأرشفة |
| created_at / updated_at | TIMESTAMP | التوقيت |

**قواعد:** Owner واحد له عدة Wallets؛ Wallet واحدة تتبع Owner واحدًا. لا يوجد `financial_source_id` على Wallet. لا GL مستقل لكل Wallet. الأرشفة لا تمحو التاريخ ولا تصفر الرصيد؛ تحذير عند وجود رصيد أو حجز أو التزام مفتوح.

# 5. Projects and Transaction Categories

## projects

مشروعات MixWallet المرجعية، ويمكن أن تكون محلية أو مرتبطة بمشروع خارجي.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| external_project_id | BIGINT NULL FK | مرجع المشروع الخارجي |
| name | VARCHAR(190) | الاسم الحالي/المحلي |
| is_external | BOOLEAN | هل مصدره خارجي |
| is_active | BOOLEAN | الحالة |
| archived_at | TIMESTAMP NULL | إخفاء من اختيارات الربط الجديدة |
| created_at / updated_at | TIMESTAMP | التوقيت |

بيانات العميل الخارجية تُقرأ عبر المشروع من `external_projects.external_client_id`؛ لا تخزن نسخة مرجعية ثانية من العميل على المشروع المحلي. الحركات تحفظ Snapshot لأسماء العميل والمشروع وقت التسجيل.

## transaction_categories

قائمتان منفصلتان لـIncome وExpense، بمستويين فقط.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| name | VARCHAR(120) | الاسم |
| type | VARCHAR(20) | income / expense |
| parent_id | BIGINT NULL FK | NULL للرئيسي؛ الفرعي يشير لرئيسي من نفس النوع |
| description | TEXT NULL | وصف اختياري |
| color | VARCHAR(30) NULL | لون اختياري |
| sort_order | INTEGER | ترتيب يدوي |
| is_active | BOOLEAN | الحالة |
| archived_at | TIMESTAMP NULL | الأرشفة |
| created_at / updated_at | TIMESTAMP | التوقيت |

**قيود:** الاسم فريد بعد التطبيع داخل Workspace ونوع الحركة بالكامل. لا يتغير مستوى التصنيف أو الأب بعد الإنشاء. لا حذف نهائي. لا أرشفة لتصنيف مستخدم أو رئيسي له فرع مستخدم. أرشفة/استعادة الرئيسي وفروعه المرتبطة بالعملية الأصلية Atomic. يمكن اختيار الرئيسي مباشرة حتى مع وجود فروع. الفرعي يرث لون الأب افتراضيًا ويمكن تخصيصه. تفاصيل XLSX في سجل القرارات.

# 6. Transactions and Income Distribution

## transactions

رأس الحدث المالي التشغيلي. لا يمثل دفتر الأستاذ ولا يُجمع مبلغه مرة أخرى مع Journal Lines.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| reference | VARCHAR(100) NULL | مرجع اختياري |
| type | VARCHAR(30) | income / expense / transfer / allocation / adjustment / reversal / repayment / opening_balance |
| status | VARCHAR(20) | posted / reversed |
| amount_minor | BIGINT | مبلغ موجب |
| currency | CHAR(3) | العملة |
| occurred_at | DATETIME | وقت حدوث العملية |
| description | TEXT NULL | الوصف |
| category_id | BIGINT NULL FK | مطلوب لـIncome/Expense فقط |
| owner_id | BIGINT NULL FK | Owner المنسوب إليه الحدث |
| wallet_id | BIGINT NULL FK | Wallet عند انطباقها |
| financial_source_id | BIGINT NULL FK | المصدر الفعلي للحركة النقدية |
| project_id | BIGINT NULL FK | المشروع المحلي |
| party_id | BIGINT NULL FK | الطرف المقابل عند الحاجة |
| client_name_snapshot | VARCHAR(190) NULL | اسم العميل وقت التسجيل |
| project_name_snapshot | VARCHAR(190) NULL | اسم المشروع وقت التسجيل |
| related_transaction_id | BIGINT NULL FK | الحدث المرتبط مثل Transfer أو Fee |
| created_by | BIGINT FK | المستخدم المسجل |
| posted_at | DATETIME | وقت الترحيل |
| idempotency_key | VARCHAR(100) NULL | منع التكرار |
| created_at / updated_at | TIMESTAMP | التوقيت |

**قيود حسب النوع:**
- Income: مبلغ إجمالي واحد، Wallet مستقبلة، Financial Source مستقبِل، Owner المحفظة، وتصنيف Income نشط. لا تسجل رسوم التحصيل كخصم من قيمة Income؛ الرسوم Expense منفصلة.
- Expense: Owner واحد وWallet واحدة وFinancial Source واحدة وتصنيف Expense نشط. اختيار Owner/Wallet والمصدر مستقل، ولا يشترط تطابق Owner المصدر مع Owner الحركة. يمكن ربط Project؛ والعميل يُستمد من المشروع ولا يختار منفردًا.
- عند دفع فاتورة واحدة من أكثر من مصدر، تسجل Expense مستقلة لكل مصدر مع مرجع مشترك اختياري.
- Transfer: تفاصيل المصدر والوجهة في جدول `transfers`؛ ليس Income ولا Expense.
- رسوم التحصيل ورسوم التحويل تسجل Expense مستقلة مرتبطة بالحدث الأصلي عبر `related_transaction_id`.
- لا يُستخدم `external_client_id` على Transaction؛ العميل يُستمد من المشروع الخارجي المرتبط، مع حفظ Snapshot.
- الحركات لا تُعدّل ولا تُحذف بعد الترحيل. العكس حدث مستقل مرتبط بالأصل وبسبب واضح.

## income_allocations

تفاصيل توزيع مبلغ Income يدويًا عند التسجيل على Wallets تابعة لـOwners آخرين. لا توجد Distribution Rules.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| income_transaction_id | BIGINT FK | Income الأصلي |
| owner_id | BIGINT FK | Owner الوجهة |
| wallet_id | BIGINT FK | Wallet الوجهة |
| amount_minor | BIGINT | الجزء الموزع |
| currency | CHAR(3) | العملة |
| created_at | TIMESTAMP | الإنشاء |

**قيود:** كل Wallet وجهة تظهر مرة واحدة في Income نفسه. لا تكون هي Wallet المستقبلة ولا تتبع Owner المحفظة المستقبلة. يمكن اختيار عدة Wallets للـOwner الوجهة نفسه. مجموع التوزيعات لا يتجاوز مبلغ Income، ويجب أيضًا أن تبقى جميع أرصدة Wallets والمصدر غير سالبة بعد احتساب الرسوم والحركات المرتبطة. المتبقي يظل في Wallet المستقبلة. هذه الصفوف Snapshot للتوزيع؛ الأثر المالي الوحيد هو Journal Entry/Entries المرتبطة بالـIncome وفق Posting Matrix.

## transaction_reversals

ربط مستقل يدعم العكس الكامل أو الجزئي المتكرر مع الحفاظ على الحركات والقيود الأصلية دون تعديل. هذا الجدول هو المرجع الوحيد لعلاقة الأصل بالعكس؛ لا تكرر original/reversal IDs أو reason داخل Transaction أو Journal Entry.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| original_transaction_id | BIGINT FK | الحركة الأصلية |
| reversal_transaction_id | BIGINT UNIQUE FK | حركة العكس المستقلة |
| original_journal_entry_id | BIGINT FK | القيد الأصلي |
| reversal_journal_entry_id | BIGINT UNIQUE FK | القيد العكسي |
| amount_minor | BIGINT | مبلغ العكس |
| reason | TEXT | سبب التصحيح |
| created_by | BIGINT FK | المنفذ |
| created_at | TIMESTAMP | وقت العكس |

**قيود:** لا يتجاوز مجموع مبالغ العكس المبلغ الأصلي القابل للعكس. كل reversal transaction يرتبط بأصل واحد فقط. العكس الجزئي لا يغير حالة الأصل إلى reversed بالكامل إلا إذا اكتمل عكس المبلغ المتبقي. يتم قفل الأصل والتحقق من الحركات التابعة قبل العكس.

# 7. Transfers, Source Allocation and Provenance

## transfers

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| transaction_id | BIGINT UNIQUE FK | Transaction من نوع transfer |
| from_financial_source_id | BIGINT FK | المصدر المحوّل منه |
| to_financial_source_id | BIGINT FK | المصدر المستلم |
| amount_minor | BIGINT | المبلغ المحول |
| currency | CHAR(3) | العملة |
| fee_expense_transaction_id | BIGINT NULL UNIQUE FK | Expense رسوم التحويل |
| created_at | TIMESTAMP | الإنشاء |

**قيود:** المصدر والوجهة مختلفان، ويتبعان Owner نفسه، والعملة واحدة. مجموع `transfer_wallet_allocations.amount_minor` يساوي مبلغ التحويل. قيد التحويل ينقل الرصيد بين حسابي GL للمصدرين مع الحفاظ على كل Wallet/Unallocated split؛ لا يسجل Income/Expense. الرسوم Expense مستقلة ولا تخصم مرتين.

## transfer_wallet_allocations

تفصيل تقسيم مبلغ التحويل حسب المحافظ، للحفاظ على إسناد الأموال عند نقلها بين مصدرين. هذه التفاصيل لا تنشئ رصيدًا مستقلًا؛ قيد التحويل هو الأثر المالي الوحيد.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| transfer_id | BIGINT FK | التحويل |
| wallet_id | BIGINT NULL FK | NULL فقط للجزء Unallocated |
| owner_id | BIGINT NULL FK | Owner المحفظة؛ NULL للـUnallocated |
| allocation_bucket | VARCHAR(20) | allocated / unallocated |
| amount_minor | BIGINT | الجزء من مبلغ التحويل |
| currency | CHAR(3) | العملة |
| created_at | TIMESTAMP | الإنشاء |

**قيود:** في allocated يلزم Wallet نشطة وOwner يطابق مالكها. في unallocated يكون owner_id وwallet_id فارغين. لا تتكرر Wallet داخل Transfer. مجموع الصفوف يساوي مبلغ Transfer تمامًا، وتُحفظ نفس التقسيمة على المصدر والوجهة.

## source_allocations

Projection قابلة لإعادة البناء من Journal Lines لتسهيل قراءة تقسيم رصيد Financial Source بين Wallets والجزء غير المحدد. **ليست مصدر حقيقة ولا يجوز تعديلها مباشرة من Use Cases.** مصدر الحقيقة الوحيد هو Journal Lines.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| financial_source_id | BIGINT FK | المصدر |
| owner_id | BIGINT NULL FK | NULL فقط للـUnallocated |
| wallet_id | BIGINT NULL FK | NULL للـUnallocated؛ وإلا Wallet تابعة للـOwner |
| allocation_type | VARCHAR(20) | allocated / unallocated |
| balance_minor | BIGINT | الرصيد المشتق الحالي |
| currency | CHAR(3) | العملة |
| recalculated_at | DATETIME | آخر إعادة بناء |
| created_at / updated_at | TIMESTAMP | التوقيت |

**Unique:** `financial_source_id + wallet_id + allocation_type` مع معالجة صف Unallocated منفردًا. **قيود:** Unallocated على مستوى Financial Source فقط، ويكون owner_id وwallet_id فارغين. في allocated يلزم Owner وWallet معًا. هذه Projection مشتقة من Journal Lines وقابلة للحذف وإعادة البناء؛ لا تُستخدم كمصدر حساب أو تُجمع مع Book Balance. التغيرات المالية لا تُكتب هنا مباشرة.

## allocation_movements

سجل أحداث غير قابل للتعديل لتغيير إسناد مبلغ داخل المصدر، دون تحريك النقد أو إنشاء Income/Expense أو قيد نقدي جديد.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| transaction_id | BIGINT FK | Transaction من نوع allocation |
| journal_entry_id | BIGINT UNIQUE FK | القيد المتوازن الذي سجل إعادة الإسناد |
| financial_source_id | BIGINT FK | المصدر |
| from_wallet_id | BIGINT NULL FK | Wallet المصدر؛ NULL عند النقل من Unallocated |
| to_wallet_id | BIGINT NULL FK | Wallet الوجهة؛ NULL عند النقل إلى Unallocated |
| from_allocation_bucket | VARCHAR(20) | allocated / unallocated |
| to_allocation_bucket | VARCHAR(20) | allocated / unallocated |
| amount_minor | BIGINT | مبلغ موجب |
| currency | CHAR(3) | العملة |
| created_by | BIGINT FK | المنفذ |
| created_at | TIMESTAMP | الإنشاء |

**قيود:** يجب أن يكون أحد طرفي الحركة Wallet أو Unallocated وفق bucket، ولا يجوز أن يكون الطرفان Unallocated معًا. لا ترتبط هذه الحركة بمعرفات صفوف source_allocations لأنها Projection قابلة لإعادة البناء وقد تتغير معرفاتها. يُطابق كل حدث مع Journal Entry المتوازن الذي يحمل المصدر وWallet/bucket من وإلى. لا يُستخدم هذا الجدول بدل income_allocations؛ الأول لحركة تخصيص مستقلة، والثاني Snapshot توزيع Income وقت تسجيله.

## provenance_lots

دفعات منشأ لأغراض التتبع فقط، لا تمثل رصيدًا إضافيًا. حقل remaining_amount_minor Projection مشتقة قابلة لإعادة البناء من أحداث المنشأ والتحويل، ولا يجوز استخدامه كمصدر لحساب أرصدة المصدر أو Wallet.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| origin_transaction_id | BIGINT FK | الحدث المنشئ للأموال |
| origin_financial_source_id | BIGINT FK | المصدر الأصلي |
| current_financial_source_id | BIGINT FK | المصدر الحالي |
| original_amount_minor | BIGINT | قيمة المنشأ |
| remaining_amount_minor | BIGINT | المتبقي في هذا المصدر |
| currency | CHAR(3) | العملة |
| created_at / updated_at | TIMESTAMP | التوقيت |

## transfer_provenance_allocations

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| transfer_id | BIGINT FK | التحويل |
| provenance_lot_id | BIGINT FK | دفعة المنشأ |
| amount_minor | BIGINT | الجزء المنقول |
| created_at | TIMESTAMP | الإنشاء |

تُقفل دفعات المنشأ عند التحويل، ولا يتجاوز مجموع الأجزاء المنقولة المتبقي. عند التحويل الجزئي يبقى الجزء غير المنقول في المصدر السابق. هذه الجداول للتتبع ولا تضيف قيمة إلى الأرصدة أو القيود.

# 8. Chart of Accounts and Journal

## ledger_accounts

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| parent_id | BIGINT NULL FK | الحساب الأب |
| code | VARCHAR(30) | كود يولد تلقائيًا |
| name | VARCHAR(150) | الاسم |
| account_type | VARCHAR(20) | asset / liability / equity / income / expense |
| normal_balance | VARCHAR(10) | debit / credit |
| currency | CHAR(3) | العملة |
| is_system | BOOLEAN | حساب نظامي |
| is_active | BOOLEAN | الحالة |
| created_at / updated_at | TIMESTAMP | التوقيت |

**Unique:** `workspace_id + code`. أكواد النظام تولد حسب المجموعة والموقع. لكل Financial Source حساب GL واحد مستقل، ولا ينشأ حساب لكل Owner أو Wallet أو Project. يمنع حذف حساب له Journal Lines.

## journal_entries

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| transaction_id | BIGINT FK | الحدث التشغيلي المرتبط، بما فيه opening_balance |
| entry_number | VARCHAR(50) | رقم القيد |
| description | TEXT NULL | الوصف |
| status | VARCHAR(20) | posted / reversed |
| currency | CHAR(3) | العملة |
| occurred_at | DATETIME | تاريخ الأثر |
| posted_at | DATETIME | الترحيل |
| created_by | BIGINT FK | المنشئ |
| created_at | TIMESTAMP | الإنشاء |

**Unique:** `workspace_id + entry_number`. يمكن أن يرتبط الحدث بأكثر من قيد عند الحاجة، لكن كل قيد متوازن ومستقل. القيد العكسي لا يعدل الأصل.

## journal_lines

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| journal_entry_id | BIGINT FK | القيد |
| ledger_account_id | BIGINT FK | حساب GL |
| debit_minor | BIGINT | المدين |
| credit_minor | BIGINT | الدائن |
| financial_source_id | BIGINT NULL FK | المصدر |
| owner_id | BIGINT NULL FK | البعد الداخلي |
| wallet_id | BIGINT NULL FK | المحفظة |
| allocation_bucket | VARCHAR(20) | allocated / unallocated / not_applicable |
| project_id | BIGINT NULL FK | المشروع |
| party_id | BIGINT NULL FK | الطرف |
| description | VARCHAR(255) NULL | الوصف |

**قيود:** سطر واحد إما مدين أو دائن بقيمة موجبة، والآخر صفر. كل القيم غير سالبة. مجموع المدين = مجموع الدائن لكل قيد وعملة. على حساب Financial Source يجب وجود `financial_source_id`، ويكون `allocation_bucket=allocated` مع Owner وWallet، أو `unallocated` مع خلو Owner وWallet. في الحسابات غير النقدية يكون `allocation_bucket=not_applicable` ولا يستخدم `wallet_id` لحساب Wallet Balance. الحسابات والأبعاد من Workspace نفسها. لا تحديث/حذف بعد الترحيل.

## سياسة الترحيل ومصدر الأرصدة

- كل Transaction مالية تنتج Journal Entry/Entries متوازنة وفق Posting Matrix. جداول التفاصيل لا تنشئ قيدًا موازيًا.
- Income: Debit على GL المصدر مع Wallet المستقبلة، وCredit للإيراد. التوزيع الاختياري يسجل كإعادة تصنيف متوازنة على حساب GL المصدر نفسه: Debit لوجهة Wallet وCredit من Wallet المستقبلة؛ لا ينشئ Income جديدًا.
- Expense: Credit على GL المصدر مع Wallet التي اختارها المستخدم، وDebit لحساب المصروف. Owner/Wallet للمصروف مستقلان عن Owner المصدر، مع اشتراط تطابق Owner الحركة مع Owner المحفظة.
- Transfer: Credit على GL المصدر وDebit على GL الوجهة مع الحفاظ على نفس Wallet/Unallocated split؛ رسوم التحويل Expense مستقلة.
- Allocation بين Wallets أو من Unallocated: Debit وCredit على حساب GL المصدر نفسه مع اختلاف Wallet/bucket فقط؛ لا يتغير Book Balance للمصدر ولا Income/Expense.
- Wallet Balance مشتق من Journal Lines على حسابات Financial Sources مع wallet_id. Unallocated مشتق من الأسطر ذات allocation_bucket=unallocated. Source Book Balance مشتق من كل أسطر GL المصدر بغض النظر عن Wallet. مجموع Wallets + Unallocated يساوي Source Book Balance.
- Goal Funding/Release: تغيير حجز تحليلي عبر Goal Movements فقط؛ لا ينشئ Journal Entry أو يغير Wallet Balance. Goal Spend يرتبط بـExpense الفعلية ويخفض Wallet مرة واحدة.
- Receivable/Payable/Debt: الاعتراف بالحق/الالتزام لا يكرر النقد؛ التحصيل/السداد يرحل حركة نقدية مستقلة ويخفض الرصيد المستحق دون تكرار الإيراد أو المصروف.
- خرائط Posting التفصيلية والأمثلة ملزمة وفق `MixWallet_Posting_Matrix.md`؛ لا تُترك للواجهة ولا تُحسب من جداول التفاصيل.

# 9. Goals, Funding Gaps and Repayments

## goals

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| name | VARCHAR(150) | الاسم |
| description | TEXT NULL | الوصف |
| target_amount_minor | BIGINT | المستهدف |
| currency | CHAR(3) | العملة |
| due_date | DATE NULL | موعد اختياري |
| status | VARCHAR(20) | active / completed / cancelled |
| created_by | BIGINT FK | المنشئ |
| created_at / updated_at | TIMESTAMP | التوقيت |

## goal_movements

سجل حجز/فك حجز/صرف Goal. لا يمثل Income أو Expense بذاته.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| goal_id | BIGINT FK | الهدف |
| wallet_id | BIGINT FK | المحفظة الممولة |
| transaction_id | BIGINT NULL FK | الحركة الفعلية المرتبطة عند الصرف |
| movement_type | VARCHAR(20) | fund / release / spend / adjustment |
| amount_minor | BIGINT | مبلغ موجب |
| currency | CHAR(3) | العملة |
| occurred_at | DATETIME | التاريخ |
| created_by | BIGINT FK | المنفذ |
| created_at | TIMESTAMP | الإنشاء |

Goal يمكن تمويله من عدة Wallets؛ لذلك كل صف يمثل مساهمة Wallet واحدة. التمويل لا ينشئ Expense. الصرف الفعلي Expense ويُربط بحركة Goal داخل Atomic Transaction.

## funding_gaps

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| expense_transaction_id | BIGINT FK | المصروف |
| goal_id | BIGINT FK | Goal المتأثر |
| wallet_id | BIGINT FK | Wallet المتأثرة |
| amount_minor | BIGINT | مبلغ الاستخدام |
| outstanding_amount_minor | BIGINT | المتبقي لإعادة التمويل؛ Projection مشتقة من Repayments والعكس |
| status | VARCHAR(20) | open / partially_repaid / settled / cancelled |
| created_at / updated_at | TIMESTAMP | التوقيت |

**Unique منطقي:** `expense_transaction_id + goal_id`؛ لا صفوف مكررة للهدف نفسه داخل المصروف. المستخدم يحدد Goal والمبلغ يدويًا. مجموع الفجوات يساوي الجزء المتجاوز لـFree Balance، ولا يتجاوز الحجز المتاح لكل Goal. يظل الحجز الأصلي ظاهرًا، ويُنشأ Repayment مناسب ذريًا.

## repayments

جدول موحد لسداد Funding Gap أو Receivable أو Payable أو Debt. يجب ربط كل سجل بمرجع واحد فقط.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| funding_gap_id | BIGINT NULL FK | فجوة التمويل |
| debt_id | BIGINT NULL FK | الدين |
| receivable_id | BIGINT NULL FK | المستحق |
| payable_id | BIGINT NULL FK | الالتزام |
| transaction_id | BIGINT UNIQUE FK | حركة السداد الفعلية |
| amount_minor | BIGINT | مبلغ السداد |
| occurred_at | DATETIME | تاريخ السداد |
| due_date | DATE NULL | موعد الاستحقاق إذا كان مطلوبًا |
| status | VARCHAR(20) | posted / reversed |
| created_by | BIGINT FK | المنفذ |
| created_at | TIMESTAMP | الإنشاء |

**قيد إلزامي:** واحد فقط من `funding_gap_id`, `debt_id`, `receivable_id`, `payable_id` يكون غير NULL. السداد الجزئي مسموح، ومجموع السداد لا يتجاوز الرصيد المفتوح. الإلغاء بسبب لا يحذف الحركة الأصلية؛ يستخدم عكسًا. Due Date اختياري للالتزام، ويفضل أن يكون على سجل الالتزام نفسه؛ وجوده هنا لقطة استحقاق عند إنشاء السداد إذا تطلبت الواجهة ذلك، وليس مصدر الحقيقة للاستحقاق.

# 10. External Parties, Receivables, Payables and Debts

## receivables

حق مستحق لنا من External Party.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| external_party_id | BIGINT FK | الطرف المدين لنا |
| owner_id | BIGINT NULL FK | Owner صاحب الحق داخليًا |
| recognition_transaction_id | BIGINT NULL FK | حركة إثبات الحق |
| recognition_journal_entry_id | BIGINT NULL FK | قيد إثبات الحق |
| project_id | BIGINT NULL FK | المشروع |
| description | TEXT | الوصف |
| principal_amount_minor | BIGINT | أصل المبلغ |
| currency | CHAR(3) | العملة |
| due_date | DATE NULL | الاستحقاق |
| status | VARCHAR(20) | open / partially_paid / settled / cancelled |
| created_by | BIGINT FK | المنشئ |
| created_at / updated_at | TIMESTAMP | التوقيت |

## payables

التزام علينا لصالح External Party؛ لا يزيد Wallet Balance تلقائيًا.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| external_party_id | BIGINT FK | الطرف الدائن |
| owner_id | BIGINT NULL FK | Owner الذي يتحمل الالتزام داخليًا |
| recognition_transaction_id | BIGINT NULL FK | حركة إثبات الالتزام |
| recognition_journal_entry_id | BIGINT NULL FK | قيد إثبات الالتزام |
| recognition_account_type | VARCHAR(20) | expense / asset / other |
| project_id | BIGINT NULL FK | المشروع |
| description | TEXT | الوصف |
| principal_amount_minor | BIGINT | أصل المبلغ |
| currency | CHAR(3) | العملة |
| due_date | DATE NULL | الاستحقاق |
| status | VARCHAR(20) | open / partially_paid / settled / cancelled |
| created_by | BIGINT FK | المنشئ |
| created_at / updated_at | TIMESTAMP | التوقيت |

## debts

قرض/دين بين طرفين خارجيين معرفين كـExternal Parties.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| creditor_external_party_id | BIGINT FK | الدائن |
| debtor_external_party_id | BIGINT FK | المدين |
| owner_id | BIGINT NULL FK | Owner المرتبط داخليًا |
| project_id | BIGINT NULL FK | المشروع |
| description | TEXT | الوصف |
| principal_amount_minor | BIGINT | أصل الدين |
| currency | CHAR(3) | العملة |
| due_date | DATE NULL | الاستحقاق |
| status | VARCHAR(20) | open / partially_paid / settled / cancelled |
| created_by | BIGINT FK | المنشئ |
| created_at / updated_at | TIMESTAMP | التوقيت |

لا يسجل تحصيل Receivable سبق إثباته كإيراد مرة ثانية. كل دفعة مرتبطة بالالتزام الأصلي وبـTransaction نقدية منفصلة. لا يُنشأ Payable لمجرد توزيع داخلي بين Owners.

# 11. Reconciliation

## account_reconciliations

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| financial_source_id | BIGINT FK | المصدر |
| statement_at | DATETIME | تاريخ الكشف |
| book_balance_minor | BIGINT | الرصيد الدفتري المحسوب من GL |
| actual_balance_minor | BIGINT NULL | الرصيد الفعلي |
| difference_minor | BIGINT NULL | الفرق المحسوب |
| status | VARCHAR(20) | pending / matched / discrepancy |
| notes | TEXT NULL | ملاحظات |
| created_by | BIGINT FK | المنفذ |
| created_at / updated_at | TIMESTAMP | التوقيت |

## account_reconciliation_items

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| reconciliation_id | BIGINT FK | المطابقة |
| description | TEXT | الوصف |
| amount_minor | BIGINT NULL | قيمة العنصر إن كانت معروفة؛ NULL للملاحظة غير الكمية |
| item_type | VARCHAR(30) | statement_item / unexplained_difference / resolved |
| status | VARCHAR(20) | pending / resolved |
| transaction_id | BIGINT NULL FK | الحركة الناتجة بعد التحقق |
| resolution_notes | TEXT NULL | نتيجة المراجعة |
| created_at / updated_at | TIMESTAMP | التوقيت |

الفرق غير المفسر يظل عنصر مراجعة بلا أثر مالي؛ لا Income ولا Expense ولا Adjustment تلقائيًا. لا تغلق المطابقة كمتسوية ما دام الفرق قائمًا. أي تسوية لاحقة تتطلب تحديد السبب وتسجيل الحركة المناسبة.

# 12. MixCode Integration

## external_clients

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| provider | VARCHAR(50) | النظام المصدر |
| external_id | VARCHAR(100) | المعرف الخارجي |
| name | VARCHAR(190) | الاسم الحالي |
| is_active | BOOLEAN | حالة المرجع |
| archived_at | TIMESTAMP NULL | إخفاؤه من الربط الجديد |
| last_synced_at | DATETIME NULL | آخر مزامنة |
| created_at / updated_at | TIMESTAMP | التوقيت |

**Unique:** `workspace_id + provider + external_id`.

## external_projects

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| external_client_id | BIGINT NULL FK | العميل الخارجي إن وجد |
| provider | VARCHAR(50) | النظام المصدر |
| external_id | VARCHAR(100) | المعرف الخارجي |
| name | VARCHAR(190) | الاسم الحالي |
| is_active | BOOLEAN | حالة المرجع |
| archived_at | TIMESTAMP NULL | إخفاؤه من الربط الجديد |
| last_synced_at | DATETIME NULL | آخر مزامنة |
| created_at / updated_at | TIMESTAMP | التوقيت |

**Unique:** `workspace_id + provider + external_id`. يحتفظ المشروع الخارجي بالعميل المرتبط إن وجد؛ يمكن أن يكون المرجع NULL إذا لم يكن للمشروع عميل في النظام المصدر. عند اختيار مشروع له عميل، يستمد MixWallet العميل تلقائيًا منه؛ لا تخزن الحركات external_client_id مستقلًا ولا تسمح بربط عميل دون مشروع.

## integration_connections

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| provider | VARCHAR(50) | MixCode |
| status | VARCHAR(20) | active / inactive / error |
| secret_reference | VARCHAR(255) NULL | مرجع السر في مخزن آمن، لا السر نفسه |
| settings | JSON NULL | إعدادات غير سرية |
| last_successful_sync_at | DATETIME NULL | آخر نجاح |
| next_sync_at | DATETIME NULL | الموعد القادم |
| created_at / updated_at | TIMESTAMP | التوقيت |

## integration_sync_runs

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| connection_id | BIGINT FK | الاتصال |
| started_at | DATETIME | البداية |
| finished_at | DATETIME NULL | النهاية |
| status | VARCHAR(20) | running / succeeded / partial / failed |
| created_count | INTEGER | إضافات |
| updated_count | INTEGER | تحديثات |
| error_count | INTEGER | أخطاء |
| created_at | TIMESTAMP | الإنشاء |

## integration_sync_logs

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| sync_run_id | BIGINT FK | تشغيل المزامنة |
| entity_type | VARCHAR(30) | client / project |
| external_id | VARCHAR(100) | المعرف الخارجي |
| action | VARCHAR(20) | created / updated / archived / skipped / failed |
| status | VARCHAR(20) | success / retrying / failed |
| attempts | SMALLINT | عدد المحاولات |
| error_message | TEXT NULL | الخطأ |
| processed_at | DATETIME NULL | وقت المعالجة |
| created_at / updated_at | TIMESTAMP | التوقيت |

المزامنة للعملاء والمشروعات فقط؛ لا تستورد فواتير أو دفعات أو سجلات مالية. مزامنة تلقائية يومية وزر Sync Now. يعاد المحاولة تلقائيًا بعدد محدود للأخطاء المؤقتة، ثم يسجل الخطأ ويظهر. عند تعطيل/حذف مرجع في MixCode يحتفظ MixWallet بالسجل ويخفيه من اختيارات الربط الجديدة. تحفظ Transaction أسماء العميل والمشروع وقت التسجيل.

# 13. Audit Log and Supporting Tables

## audit_logs

سجل تدقيق إداري غير قابل للتعديل، مستقل عن Journal.

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| actor_user_id | BIGINT FK | المنفذ |
| event | VARCHAR(100) | الحدث |
| subject_type | VARCHAR(150) | نوع الكيان |
| subject_id | BIGINT | معرف الكيان |
| old_values | JSON NULL | القيم السابقة |
| new_values | JSON NULL | القيم الجديدة |
| description | TEXT NULL | توضيح |
| ip_address | VARCHAR(45) NULL | عنوان الشبكة |
| user_agent | TEXT NULL | بيانات العميل |
| created_at | TIMESTAMP | وقت الحدث |

يشمل تغييرات المستخدمين والعضويات والصلاحيات، التعطيل وإعادة التفعيل، إعادة تسمية Wallet، أرشفة/استعادة Owner وWallet، تعديل بيانات Financial Source، إدارة التصنيفات والإعدادات والتكامل. تسجل القيم السابقة والجديدة متى انطبق ذلك. لا يُسجل السر أو بيانات الاعتماد الحساسة. يجب أن يتم Audit Logging ضمن نفس العملية الذرية للتغييرات الإدارية المهمة.

## transaction_attachments

| العمود | النوع | الوصف |
|---|---|---|
| id | BIGINT PK | المفتاح |
| workspace_id | BIGINT FK | Workspace |
| transaction_id | BIGINT FK | الحركة |
| disk | VARCHAR(50) | مخزن الملف |
| path | VARCHAR(500) | المسار |
| original_name | VARCHAR(255) | الاسم الأصلي |
| mime_type | VARCHAR(120) | النوع |
| size_bytes | BIGINT | الحجم |
| uploaded_by | BIGINT FK | الرافع |
| created_at | TIMESTAMP | الإنشاء |

## currencies

| العمود | النوع | الوصف |
|---|---|---|
| code | CHAR(3) PK | ISO code |
| name | VARCHAR(100) | الاسم |
| minor_unit | TINYINT | عدد الخانات |
| is_active | BOOLEAN | الحالة |

MVP يستخدم EGP فقط.

# 14. قواعد الاتساق والقيود العابرة للجداول

1. كل FK تابع لـWorkspace يضمن تطابق `workspace_id`.
2. Income وExpense يتطلبان تصنيفًا نشطًا من النوع الصحيح؛ لا تصنيف للأنواع الأخرى.
3. Expense واحدة ترتبط بـOwner وWallet وFinancial Source واحد لكل سجل. Owner المحفظة يطابق Owner الحركة، لكن Owner المصدر مستقل.
4. كل Financial Source يتبع Owner واحدًا وله GL Account مستقل واحد، ولا يتغير نوعه بعد الإنشاء.
5. كل Wallet تتبع Owner واحدًا، ولا ترتبط مباشرة بمصدر مالي.
6. مجموع Income Allocations لا يتجاوز مبلغ Income؛ الوجهات Wallets نشطة وفريدة ولا تطابق Wallet المستقبلة أو Owner المستقبلة.
7. المتبقي من Income يظل في Wallet المستقبلة. Unallocated يخص Financial Source فقط ولا ينشئ Wallet أو Owner وهميًا.
8. `source_allocations` Projection مشتقة قابلة لإعادة البناء من Journal Lines؛ لا تُكتب مباشرة ولا تُجمع مع Book Balance.
9. Transfer بين مصدرين مختلفين لنفس Owner، ولا ينشئ Income/Expense. الرسوم Expense مستقلة.
10. كل Journal Entry متوازن بعملة واحدة، وكل سطر إما مدين أو دائن.
11. Financial Source Book Balance مشتق من GL Lines لحسابه؛ Wallet Balance مشتق من GL Lines على حسابات المصادر مع `wallet_id`؛ Unallocated مشتق من `allocation_bucket=unallocated`. يجب أن يساوي مجموع Wallets + Unallocated رصيد المصدر. لا تجمع Transaction أو allocation projections مرة أخرى.
12. Goal Funding/Release لا يعد Expense؛ الصرف الفعلي Expense. التمويل من Free Balance فقط إلا بتأكيد استخدام المحجوز وإنشاء Funding Gap/Repayment ذريًا.
13. مجموع Funding Gaps المرتبطة بالمصروف يساوي الجزء المتجاوز لـFree Balance، مع عدم تجاوز حجز كل Goal.
14. كل Repayment يرتبط بمرجع واحد فقط، والسداد التراكمي لا يتجاوز المستحق، ومنع التكرار يتم بقفل/Idempotency.
15. Receivable/Payable/Debt تحفظ كالتزامات/حقوق؛ لا ترفع Wallet Balance قبل حركة تخصيص/تحصيل فعلية.
16. كل عملية مالية تنشئ Transaction وتفاصيلها وJournal Entries/Lines وAudit عند الحاجة في Atomic Transaction واحدة.
17. لا تعديل/حذف للسجلات المرحلة؛ العكس مرتبط بالأصل ويحفظ السبب والمنفذ والتوقيت.
18. لا أرشفة Financial Source قبل صفر Book Balance. أرشفة Owner/Wallet لا تصفر الرصيد أو تلغي الحجز/الالتزام، وتعرض تحذيرًا.
19. Party واحدة يمكن أن تحمل Owner وExternal Party معًا؛ يمنع تكرار الهوية المنطقية.
20. فرق المطابقة غير المفسر لا ينشئ أثرًا ماليًا ولا يغلق المطابقة.
21. المزامنة الخارجية لا تنشئ حركات مالية؛ تحفظ معرفات خارجية فريدة وSnapshots على الحركات.
22. لا تُحذف سجلات التدقيق أو الحركات أو القيود عند تعطيل مستخدم أو أرشفة كيان مرجعي.

# 15. ERD مبسط

```mermaid
erDiagram
    WORKSPACES ||--o{ USERS : members
    WORKSPACES ||--o{ PARTIES : contains
    PARTIES ||--o| OWNERS : role
    PARTIES ||--o| EXTERNAL_PARTIES : role
    OWNERS ||--o{ FINANCIAL_SOURCES : owns
    OWNERS ||--o{ WALLETS : owns
    LEDGER_ACCOUNTS ||--o| FINANCIAL_SOURCES : cash_account
    PROJECTS ||--o{ WALLETS : optional
    PROJECTS ||--o{ TRANSACTIONS : tagged
    TRANSACTION_CATEGORIES ||--o{ TRANSACTIONS : classifies
    TRANSACTIONS ||--o{ INCOME_ALLOCATIONS : distributes
    WALLETS ||--o{ INCOME_ALLOCATIONS : destination
    TRANSACTIONS ||--o{ TRANSACTION_REVERSALS : reversed_by
    TRANSACTIONS ||--o| TRANSFERS : transfer_detail
    TRANSFERS ||--o{ TRANSFER_WALLET_ALLOCATIONS : preserves_split
    FINANCIAL_SOURCES ||--o{ SOURCE_ALLOCATIONS : attribution
    FINANCIAL_SOURCES ||--o{ ALLOCATION_MOVEMENTS : attribution
    TRANSACTIONS ||--o{ ALLOCATION_MOVEMENTS : records
    FINANCIAL_SOURCES ||--o{ PROVENANCE_LOTS : holds
    TRANSFERS ||--o{ TRANSFER_PROVENANCE_ALLOCATIONS : traces
    PROVENANCE_LOTS ||--o{ TRANSFER_PROVENANCE_ALLOCATIONS : split
    TRANSACTIONS ||--o{ JOURNAL_ENTRIES : posts
    JOURNAL_ENTRIES ||--|{ JOURNAL_LINES : contains
    LEDGER_ACCOUNTS ||--o{ JOURNAL_LINES : account
    GOALS ||--o{ GOAL_MOVEMENTS : reserves
    WALLETS ||--o{ GOAL_MOVEMENTS : funded_by
    TRANSACTIONS ||--o{ FUNDING_GAPS : causes
    GOALS ||--o{ FUNDING_GAPS : affected
    EXTERNAL_PARTIES ||--o{ RECEIVABLES : counterparty
    EXTERNAL_PARTIES ||--o{ PAYABLES : counterparty
    EXTERNAL_PARTIES ||--o{ DEBTS : party
    FINANCIAL_SOURCES ||--o{ ACCOUNT_RECONCILIATIONS : reconciled
    EXTERNAL_CLIENTS ||--o{ EXTERNAL_PROJECTS : client
    INTEGRATION_SYNC_RUNS ||--o{ INTEGRATION_SYNC_LOGS : details
    USERS ||--o{ AUDIT_LOGS : performs
    TRANSACTIONS ||--o{ TRANSACTION_ATTACHMENTS : files
```

الرسم مختصر للعلاقات الأساسية ولا يعرض كل FK أو أبعاد Journal Lines. التفاصيل والقيود في الأقسام السابقة هي المرجع.

# 16. نقاط التنفيذ الفني قبل Migrations

هذه ليست قرارات وظيفية جديدة ولا تتطلب أسئلة أخرى؛ تُحسم أثناء التصميم والتنفيذ والاختبارات:

تم إعداد الوثائق التنفيذية التالية، ولم تعد هذه بنودًا لأسئلة قرار:
1. `MixWallet_Posting_Matrix.md`: قوالب القيود وأمثلة Income/Expense/Transfer/Allocation/Goals/Debts/Reversals.
2. `MixWallet_Financial_Invariants_and_Test_Plan.md`: الثوابت المالية، اختبارات السيناريوهات، التزامن، Idempotency، العكس، التكامل والاستعادة.
3. `MixWallet_Migration_Blueprint.md`: ترتيب Migrations والقيود والفهارس وحدود مسؤولية قاعدة البيانات والتطبيق.

المتبقي قبل Migrations هو تنفيذ هذه المواصفات بعد مراجعة Stack والاستضافة؛ وهي أعمال هندسية وليست قرارات استخدام جديدة.

---

# 17. قرارات النموذج المالي المحسومة في 2026-11-15

هذا القسم سجل قرارات وظيفية تاريخي. عند أي تعارض مع بنية الجداول والقيود في الأقسام 1–16، تكون الأولوية للبنية الموحدة الحالية وللقرارات الأحدث المؤرخة بعد هذا القسم. أي قوائم غير مكتملة داخل السجل التاريخي لا تُعد أسئلة قرار حالية؛ راجع Roadmap وMixWallet_Documentation_Index.md للمهام التنفيذية النشطة. لا توجد أسئلة قرار وظيفية معلقة على المستخدم؛ المتبقي تنفيذ هندسي واختبارات.

## 17.1 معنى Financial Source وOwner وWallet

- `Financial Source` يحدد مكان وجود الأموال فعليًا، مثل NBE أو Vodafone Cash أو Cash.
- `Owner` يحدد الشخص أو الكيان الذي ننسب إليه حصة أو استحقاقًا داخل النظام، وليس بالضرورة المالك القانوني للحساب أو المال.
- `Owner` كيان مستقل لتحديد لمن ننسب الأموال أو الاستحقاق، مثل Alaa أو Hamza أو MixCode.
- Owner واحد يمكن أن يمتلك عدة Wallets، وكل Wallet تتبع Owner واحدًا.
- `Wallet` رصيد مالي منطقي مستقل عن Financial Source، ويمكن أن يتكون من أموال وصلت من مصادر مختلفة أو من دخل مشروع أو تحويل.
- أمثلة: MixCode General، MixCode Taxes، أو Wallet مخصصة لمشروع Mosaada.
- أنواع Owner: `person | organization | other`.
- أنواع Wallet: `general | project | purpose | other`.
- يجب عرض إجمالي Wallet وتوزيع رصيدها حسب مصادر تكوين الأموال، مع سجل حركات كامل.
- Project كيان مستقل؛ يمكن تتبعه بمحفظة Project Wallet أو بمعاملات مرتبطة به داخل Wallet عامة مثل MixCode General.

## 17.2 Goals والحجوزات

- Goal هو تخصيص/حجز مالي لغرض محدد، وليس Financial Source ولا Wallet.
- Goal قد يتم تمويله من أكثر من Wallet.
- كل مساهمة تمويل تحتفظ بالمحفظة التي خرجت منها، وبمصدر الأموال الأصلي متى أمكن تتبعه.
- يمكن أن يكون للهدف Due Date اختياري أو يظل مفتوحًا بلا تاريخ.
- لا يوجد افتراض بأن الأهداف شهرية أو سنوية؛ يحدد المستخدم التاريخ حسب طبيعة الهدف.
- أمثلة: إيجار المقر السنوي، تجديد المقر، الضرائب، واحتياطي الطوارئ.
- تمويل Goal لا يسجل مصروفًا. الصرف الفعلي يسجل Expense ويرتبط بحركة Goal داخل عملية Atomic واحدة.

## 17.3 Wallet Balances وFree Balance

يجب إظهار الأرصدة التالية لكل Wallet:

- `Wallet Balance`: إجمالي الرصيد المنسوب للمحفظة.
- `Reserved Balance`: إجمالي المبالغ المحجوزة حاليًا في Goals.
- `Free Balance`: الجزء الحر المتاح للتصرف، ويحسب مبدئيًا كالتالي:

`Free Balance = Wallet Balance - Reserved Balance`

قواعد الاستخدام:

- تمويل Goal جديد مسموح من Free Balance فقط للمحفظة الممولة.
- لا يجوز تمويل Goal من مبلغ محجوز بالفعل في Goal آخر.
- إذا تجاوز Expense أو سحب `Free Balance` بسبب استخدام أموال محجوزة في Goal، يسمح النظام بالعملية بعد تحذير واضح يبين مقدار التجاوز والأهداف/المساهمات المتأثرة وتأكيد المستخدم.
- لا يجوز أن تتجاوز قيمة Expense أو السحب إجمالي `Wallet Balance`؛ أي عملية تجعل `Wallet Balance` أقل من صفر تُرفض.
- لا يخفض النظام الحجز الأصلي تلقائيًا عند استخدام مال محجوز؛ بل يحتفظ به ويظهر `Funding Gap` وينشئ `Repayment` للمحفظة التي استُخدمت أموالها.
- يجب عدم السماح باحتساب نفس الأموال مرتين أو إخفاء أثر استخدام الأموال المحجوزة.

## 17.4 Repayments الناتجة عن استخدام الأموال المحجوزة

- عند استخدام مبلغ محجوز من Wallet/Goal في غير الغرض المحجوز له، ينشئ النظام تلقائيًا Repayment لتذكير المستخدم بإعادة المبلغ إلى المحفظة التي تم استخدام رصيدها.
- يجب دعم السداد الجزئي، وإظهار المسدد والمتبقي.
- Due Date للـ Repayment اختياري.
- يمكن إلغاء Repayment يدويًا مع تسجيل السبب والاحتفاظ بسجل التدقيق.
- إلغاء Repayment لا يلغي أو يحذف الحركة المالية الأصلية.
- يجب أن تكون حركة الاستخدام وإنشاء Funding Gap وRepayment مترابطة ذريًا، مع سجل واضح يمكن مراجعته.

## 17.5 قواعد واجهة Wallet

- إظهار إجمالي الرصيد بوضوح.
- إظهار مصادر تكوين الرصيد وتوزيعها في Pie Chart.
- توفير صفحة أو تبويب لسجل الحركات الكامل.
- كل حركة يجب أن تعرض مصدر الأموال أو المشروع أو التحويل المرتبط بها متى توفرت البيانات.

## 17.6 حالة التصميم والتنفيذ

تم تحويل الموضوعات التي كانت مفتوحة في النسخة السابقة إلى كيانات واضحة في الأقسام 1–14:

- مصدر تكوين رصيد Wallet وتخصيصه ممثلان عبر `source_allocations` و`allocation_movements`.
- الأثر المحاسبي موحد في `journal_entries` و`journal_lines`، ولا تُنشأ حركة مالية موازية لمجرد العرض.
- تتبع أصل الأموال والتحويلات الجزئية ممثل عبر `provenance_lots` و`transfer_provenance_allocations`.
- تمويل الأهداف وفجوات التمويل والسداد ممثلة عبر `goal_movements` و`funding_gaps` و`repayments`.
- قواعد منع التكرار والذرية وعدم سلبية الرصيد موضحة في قسم قواعد الاتساق.

المتبقي أعمال تنفيذ واختبار، وليس قرارات مطلوبة من المستخدم: مراجعة أنواع القيود المحاسبية لكل سيناريو، تثبيت القيود المركبة النهائية، اختبار التزامن والعكس والسداد الجزئي وتتبع المنشأ، ثم إنشاء Migrations وخدمات واختبارات آلية.

لا تبدأ Migrations قبل إتمام المراجعة الهندسية والاختبارات المرجعية، ولا يُعاد فتح القرارات الوظيفية المحسومة لمجرد أن تفاصيل التنفيذ لم تُكتب بعد.

---

# 18. تحديث Wallet Type — 2026-11-15

تم اعتماد وجود `type` لكل Wallet كتصنيف تنظيمي. القيم الأولية:

| القيمة | الاستخدام | مثال |
|---|---|---|
| `person` | رصيد منسوب لشخص | حمزة، Alaa |
| `organization` | رصيد منسوب لكيان أو شركة | MixCode |
| `purpose` | رصيد مخصص لغرض أو التزام | الضرائب، المحاسب |
| `other` | أي استخدام آخر | حسب الحاجة |

- الحقل مطلوب في Wallet، مع قيمة افتراضية `other` عند الحاجة إلى إنشاء سريع.
- النوع لا يغير قواعد الرصيد أو القيود المحاسبية.
- لا نضيف `operational` كنوع مستقل حاليًا؛ لأنه وصف لاستخدام المحفظة وقد يتداخل مع نوع `organization`.
- يمكن إضافة أنواع أخرى لاحقًا بناءً على استخدام حقيقي، مع الحفاظ على القيم القديمة.

يجب أن يستخدم التطبيق Backed PHP Enum للقيم السابقة، وأن تُعرّف في Data Objects كنوع TypeScript واضح.


---

# 19. حسم Owner وWallet وProject — 2026-11-15

هذا القسم هو المرجع الأحدث ويحل محل تعريفات العلاقات السابقة عند التعارض:

- Owner كيان مستقل مطلوب، لأننا نحتاج معرفة لمن تُنسب الأموال. التطبيق داخلي ولا يحتاج نموذج عضويات وصلاحيات متعدد العملاء في MVP.
- العلاقة: Owner واحد إلى عدة Wallets، وWallet واحدة تتبع Owner واحدًا.
- Wallet مستقلة عن Financial Source؛ لا يتم ربطها بمصدر واحد، ويمكن أن تتكون من عدة مصادر.
- يجب الاحتفاظ بمصدر التمويل على مستوى الحركات، لا على مستوى تعريف Wallet.
- تصنيف Owner: `person | organization | other`.
- تصنيف Wallet: `general | project | purpose | other`. يجب استبدال القيم القديمة `person | organization | purpose | other` في تصميم Wallet وPHP Enum.
- Project كيان مستقل. إما أن يرتبط بـ Project Wallet لمتابعة رصيد مستقل، أو ترتبط معاملات المشروع بـ `project_id` داخل Wallet مثل MixCode General.
- يجب أن يمكن حساب إجمالي ما استلمه المشروع، وما تم توزيعه أو صرفه، والمتبقي منه في الطريقتين.
- Goal مستقل عن Wallet. وجود Wallet باسم Taxes لا يغني عن Goal إذا كنا نحتاج مبلغًا مستهدفًا وحجزًا وتقدمًا وموعدًا.
- يجب إزالة `source_owner_allocations` كعلاقة أساسية؛ فهي تفرض ربط المالك بمصدر قبل المحفظة وتمنع النموذج المطلوب. يصبح مصدر التمويل مرتبطًا بالحركات المالية الفعلية.

قبل Migrations النهائية، يجب توحيد `wallet_funding_movements` مع `allocation_movements` وJournal Lines في تصميم واحد متسق، بحيث لا نكرر نفس الحركة في أكثر من سجل مستقل.


## 18. قرار Unallocated Balance — 2026-11-15

**القرار المعتمد: Unallocated يُتتبع على مستوى Financial Source.**

لا يتم إنشاء Unallocated Wallet ولا Owner افتراضي. أي مبلغ موجود في Financial Source ولم يُحدد بعد لمن يُنسب يظل ضمن Unallocated Balance الخاص بالمصدر وعملته.

عند تحديد المستحق لاحقًا، تُسجل حركة تخصيص من رصيد Unallocated إلى Owner وWallet المستهدفين. يجب أن تحفظ الحركة المصدر المالي الأصلي، والمبلغ، والعملة، والتاريخ، والمرجع، وأن ترتبط بالأثر المحاسبي دون إنشاء دخل أو مصروف أو تكرار احتساب الأموال.

**قاعدة الاتزان:** مجموع المبالغ المنسوبة إلى Owners/Wallets والمبلغ Unallocated يجب أن يطابق الرصيد الدفتري الموزع/القابل للتوزيع للمصدر، مع عدم جمع المصدر ومحافظه أو مكوناته مرتين في الإجماليات.

يبقى تصميم الجدول/الحقل الدقيق وآلية الربط بالـ Journal Lines جزءًا من توحيد نموذج الحركات والـ Chart of Accounts، وليس سببًا لإعادة فتح قرار عدم إنشاء Unallocated Wallet.


## 22. اعتماد External Parties وربط الديون والمستحقات — 2026-11-15

**القرار الوظيفي المعتمد:** استخدام هوية `Party` واحدة للشخص أو الجهة، مع فصل الأدوار الوظيفية `Owner` و`External Party` وربط الديون والمستحقات بدور External Party. لا تُكرر بيانات الهوية إذا كان الشخص نفسه يؤدي الدورين.

### الكيانات والعلاقات المطلوبة

- دور `External Party` المرتبط بـ`Party`: بيانات الطرف المقابل، مثل الاسم والنوع وبيانات التواصل والحالة.
- `receivables`: مبالغ مستحقة لنا على External Party.
- `payables`: مبالغ مستحقة علينا لصالح External Party.
- `debts`: تستخدم عند الحاجة لتمثيل قرض/دين بين طرفين، مع تحديد المدين والدائن بوضوح؛ لا نستخدم كلمة Debt بشكل مبهم دون اتجاه.
- `repayments` أو سجل تسويات/دفعات مرتبط بالمستحق: يدعم الدفعات الجزئية ويحتفظ بالمبلغ الأصلي والمسدد والمتبقي.
- يمكن ربط Receivable أو Payable أو Debt اختياريًا بـ `owner_id` لتحديد المالك الداخلي الذي يعود له الحق أو يتحمل الالتزام، وبـ `project_id` لتحديد المشروع المرتبط.
- لا تجعل `external_party_id` بديلًا عن `owner_id` أو `project_id`؛ كل حقل يجيب عن سؤال مختلف.
- يمكن أن يمثل الشخص/الكيان نفسه في النظام كـ Owner وكـ External Party إذا كان يؤدي الدورين. يحدد التصميم الفني لاحقًا هل نربط السجلين بجدول Party/Contact موحد أم نحافظ على سجلين منفصلين مع علاقة واضحة؛ لا نكرر هوية الشخص بلا داعٍ.

### أمثلة قبول

1. إيجار المقر: Payable للطرف المؤجر، ويمكن نسبته إلى Owner مثل MixCode وربطه بمشروع/مركز تكلفة إذا كان ذلك مناسبًا.
2. دين Alaa لحمزة: يسجل كالتزام على Alaa لصالح Hamza، ولا يُسجل تلقائيًا كمصروف MixCode.
3. مبلغ مستحق لحمزة على MixCode: Payable للطرف Hamza مع ربطه بـ Owner MixCode.
4. فاتورة عميل لم تُحصّل: Receivable على العميل، مع ربطها بمشروعها.
5. سداد جزئي: يخفض الرصيد المتبقي للمستحق فقط، ولا يعيد تسجيل المصروف أو الإيراد الأصلي.

### ضوابط

- يجب تحديد المدين والدائن والطرف المقابل بوضوح في كل Debt.
- تاريخ الاستحقاق اختياري.
- لا تُسجل المبالغ التقديرية؛ كل مبلغ مالي مرحّل يجب أن يكون مؤكدًا.
- لا يؤدي إنشاء المستحق أو تسويته إلى تكرار الإيراد أو المصروف.
- لا يُعامل Goal على أنه Payable؛ قد يتعايشان لنفس الغرض لكن لكل منهما معنى مالي مختلف.
- التصميم النهائي للجداول والقيود المحاسبية وربط الدفعات يظل ضمن مهام Chart of Accounts والـ ERD التفصيلي قبل Migrations.


## 25. توضيح Unallocated والمتبقي في Wallet المستقبلة — القرار الأحدث

- يظل `Unallocated Balance` على مستوى Financial Source فقط، ولا يُنشأ له Owner أو Wallet.
- عند تسجيل دخل في Wallet، أي جزء لا يخصصه المستخدم إلى Wallet أخرى يظل ضمن رصيد Wallet المستقبلة.
- لا يُعرض المتبقي من شاشة تسجيل الدخل باعتباره Unallocated ولا يُنشأ له تخصيص مؤجل تلقائي.
- أي تخصيص لاحق بين Wallets يسجل كحركة مستقلة وفق قواعد Allocation المعتمدة.
- تعرض واجهة إعداد التوزيع النسب والمبالغ المخصصة والمبلغ/النسبة المتبقية قبل التأكيد، وتوضح أن المتبقي سيظل Unallocated.
- لا يجوز ترحيل إجمالي توزيعات يتجاوز قيمة الإيراد، ولا يجوز أن يؤدي التقريب إلى زيادة المبلغ الموزع عن الإجمالي.


## 26. اعتماد العملة في الإصدار الأول — 2026-11-15

**القرار المعتمد:** يدعم MVP عملة EGP فقط، مع تصميم يسمح بإضافة عملات أخرى مستقبلًا دون إعادة بناء النموذج المالي.

- جميع Financial Sources وWallets وTransactions وGoals وReceivables وPayables وDebts في MVP تستخدم EGP فقط.
- لا يُسمح بإنشاء أو ترحيل حركة بعملة أخرى في الإصدار الأول.
- تُخزن المبالغ كأعداد صحيحة بوحدة العملة الصغرى (minor units) وفق دقة العملة، ولا تستخدم floating-point للحسابات المالية.
- يجب أن تحمل السجلات المالية العملة صراحةً أو ترثها من كيان مضبوط بطريقة تمنع اختلاف العملات داخل القيد الواحد.
- كل Journal Entry يجب أن يكون متوازنًا داخل العملة نفسها.
- لا توجد عمليات صرف عملات أو أسعار تحويل في MVP.
- عند إضافة تعدد العملات مستقبلًا، يجب تصميم Exchange Rates وFX Conversion وقيود فروق العملة صراحةً، وعدم جمع أرصدة عملات مختلفة مباشرة.


## 27. اعتماد تتبع أصل الأموال عبر تحويلات Financial Sources — 2026-11-15

**القرار الوظيفي المعتمد:** يجب الاحتفاظ بمنشأ الأموال (Origin/Provenance) عبر كل تحويل بين Financial Sources، بما يسمح بتتبع المبلغ إلى مصدره الأول حتى بعد سلسلة من التحويلات.

### متطلبات التتبع

- يجب ربط التحويل الصادر والتحويل الوارد ببعضهما كحدث تحويل واحد، مع الاحتفاظ بالمصدر المالي الأصلي للأموال.
- التحويل الجزئي ينقل provenance الخاص بالجزء المحوّل فقط؛ ولا يغير أصل الجزء المتبقي في المصدر السابق.
- يمكن أن يحتوي Financial Source واحد على مبالغ ذات أصول متعددة، ويجب الحفاظ على إمكانية تمييزها وتتبعها كلٌّ على حدة.
- يجب دعم تتبع سلسلة التحويلات عبر أكثر من Financial Source، لا مجرد حفظ مرجع للمصدر السابق في آخر تحويل.
- لا يُنشئ التحويل Income أو Expense؛ رسوم التحويل تسجل كـ Expense مستقل مرتبط بالتحويل عند وجودها.
- يجب أن تتطابق كميات/قيم الأصول المتتبعة مع حركات التحويل دون خلق أرصدة إضافية أو احتساب المبلغ نفسه في أكثر من مصدر.

### مثال قبول

إذا دخل 10,000 EGP إلى NBE، ثم حُوّل 4,000 إلى Vodafone Cash، ثم حُوّل 1,500 من Vodafone Cash إلى مصدر ثالث:
- يظل 6,000 في NBE مرتبطًا بالأصل الأول.
- يظل 2,500 في Vodafone Cash مرتبطًا بالأصل الأول.
- يكون 1,500 في المصدر الثالث مرتبطًا بالأصل الأول عبر سلسلة التحويلات.
- مجموع الأرصدة عبر المصادر يظل 10,000 EGP قبل الرسوم، دون مضاعفة.

**لا يزال مفتوحًا فنيًا:** تصميم جداول/علاقات provenance أو funding lots، وكيفية تمثيل التحويلات الجزئية ودمج أصول متعددة، وربط ذلك بالمعاملات والقيود المحاسبية دون ازدواج. لا يُحسم اسم الجدول أو أسلوب التنفيذ في هذه المرحلة.


## 28. اعتماد Chart of Accounts متكامل وربط الأبعاد التحليلية — 2026-11-15

**القرار الوظيفي المعتمد: A — بناء Chart of Accounts متكامل يعمل مع Double-Entry Accounting.**

### مجموعات الحسابات الأساسية

يجب أن يدعم دليل الحسابات على الأقل:
- Assets: النقدية والحسابات البنكية وFinancial Sources والذمم المدينة.
- Liabilities: الذمم الدائنة والديون والقروض.
- Equity: حقوق الملكية وأرصدة الملاك.
- Income: الإيرادات.
- Expenses: المصروفات.

### فصل الحسابات عن الأبعاد التحليلية

- Chart of Accounts يحدد طبيعة الحساب المحاسبي وتصنيفه.
- Financial Source يحدد مكان وجود النقد أو وسيلة الاحتفاظ به، ويرتبط بحساب أصل مناسب.
- Owner يحدد لمن تُنسب الأموال أو الحقوق/الالتزامات داخليًا.
- Wallet تمثل تقسيمًا تنظيميًا/تحليليًا لرصيد Owner، وليست بالضرورة حسابًا مستقلًا في General Ledger.
- Project يحدد المشروع المرتبط بالحركة ويستخدم كبعد تحليلي.
- لا نفترض إنشاء حساب GL مستقل لكل Wallet أو لكل Owner؛ يحدد التصميم مستوى الحسابات والأبعاد بما يمنع تضخم الدليل ويحافظ على التقارير المطلوبة.

### متطلبات تصميم ERD

- دعم شجرة حسابات ذات أكواد وأسماء وتصنيف ومستوى وحساب أب/ابن وحالة تفعيل.
- ربط Journal Lines بحساب GL، مع دعم الأبعاد التحليلية اللازمة مثل Financial Source وOwner وWallet وProject وExternal Party عند انطباقها.
- ضمان توازن كل Journal Entry وعدم خلط العملات داخل القيد.
- تعريف قواعد Posting واضحة للـ Income وExpense وTransfers وAllocations وReceivables وPayables وDebt/Loan وGoal Movements والرسوم.
- لا يؤدي Allocation أو Transfer إلى Income/Expense جديد؛ يجب أن تعكس القيود إعادة التصنيف أو نقل الأصل/التخصيص فقط حسب الحالة.
- لا تعتبر كل حركة Wallet قيدًا مستقلًا تلقائيًا؛ يجب تحديد مصدر الحقيقة المحاسبي وتجنب تكرار نفس الأثر بين transaction وallocation movement وjournal lines.

**لا يزال مفتوحًا فنيًا:** شجرة الحسابات الفعلية وأكوادها، ومدى إلزام كل بُعد على كل نوع Journal Line، وربط Wallet/Financial Source بحسابات GL، وقواعد الترحيل التفصيلية لكل نوع حدث.


## 29. اعتماد علاقة Owner بمصادره المالية — 2026-11-15

**القرار المعتمد:** كل Financial Source يتبع Owner واحدًا فقط، ويمكن أن يمتلك Owner الواحد عدة Financial Sources. لا يوجد كيان Account Holder أو Registered Holder مستقل في MVP.

### أثر القرار على ERD

- يجب تمثيل علاقة `owners 1 ── N financial_sources`، مع `financial_sources.owner_id` إلزامي يشير إلى Owner واحد.
- لا نضيف `account_holder_id` أو جدول Account Holders.
- لا يسمح بتمثيل أرصدة Owners مختلفين داخل Financial Source واحد. إذا كانت الأموال المنسوبة إلى MixCode موجودة فعليًا في حساب شخصي باسم Alaa، ننشئ داخل MixWallet Financial Source مستقلًا تحت Owner = MixCode؛ فالنموذج يتابع التوزيع الداخلي وليس الاسم القانوني للحساب البنكي.
- مثال: Alaa يمكن أن يمتلك مصدرين بنكيين ومصدر Vodafone Cash، وHamza يمتلك مصدره البنكي، وMixCode تمتلك مصدرًا بنكيًا واحدًا أو أكثر داخل النظام، حتى لو لم يكن لها حساب بنكي قانوني مستقل.
- Transfer بين مصدرين تابعين لنفس Owner يحافظ على Owner وTransfer Provenance، ولا ينشئ Income أو Expense.
- نقل الحق من Owner إلى Owner آخر ليس Transfer بين Financial Sources؛ بل حدث مالي مستقل حسب طبيعته، مثل توزيع أو تسوية مستحق.

### مهام فنية متبقية

- [ ] مراجعة تعريف جدول `financial_sources` وإضافة `owner_id` إلزامي مع FK وفهرس مناسب.
- [ ] مراجعة جميع جداول الحركات وJournal Lines لضمان اتساق Owner مع Owner الخاص بالمصدر والمحفظة.
- [ ] تحديد كيفية تسجيل تحويل بين مصدرين مختلفين لنفس Owner، مع الحفاظ على provenance دون ازدواج احتساب.
- [ ] إضافة اختبارات تمنع ربط Financial Source بأكثر من Owner أو تنفيذ Transfer بين Owners مختلفين كأنه نقل نقدي داخلي.

## 30. اعتماد أرشفة Owner وWallet — 2026-11-15

### قرارات معتمدة

- [x] دعم أرشفة Owner وWallet دون حذف السجلات.
- [x] الاحتفاظ بكل المعاملات وJournal Entries وMovements التاريخية المرتبطة بالكيان المؤرشف.
- [x] منع اختيار Owner أو Wallet مؤرشفة في المعاملات والتخصيصات الجديدة.
- [x] إظهار تحذير قبل الأرشفة إذا كان هناك رصيد أو Goals محجوزة أو Receivables/Payables/Debts مفتوحة.
- [x] الأرشفة لا تصفر الرصيد ولا تلغي الحجوزات أو المستحقات ولا تنشئ قيود تسوية تلقائيًا.
- [x] منع الحذف الفعلي لأي Owner أو Wallet له أثر مالي مرحّل.

### متطلبات فنية

- [ ] اعتماد حقل `archived_at` أو حالة أرشفة مكافئة في Owners وWallets.
- [ ] مراجعة قيود Foreign Keys وسياسات الحذف بحيث لا تستخدم cascade delete على السجلات المالية.
- [ ] تطبيق شرط عدم الأرشفة للاختيار في العمليات الجديدة، مع السماح بقراءة السجلات التاريخية.
- [ ] تحديد شروط إعادة التفعيل، إن كانت مطلوبة، دون تغيير التاريخ المالي.
- [ ] إضافة اختبارات للأرشفة مع وجود رصيد، Goals، مستحقات، ومعاملات تاريخية.

## اعتماد Workspace واحدة في الـMVP — 2026-11-15

### القرار المعتمد
- يعتمد MixWallet على Workspace واحدة فقط في الإصدار الأول.
- تضم هذه الـWorkspace جميع Owners وWallets وFinancial Sources وProjects الخاصة بالتطبيق.
- لا توجد في الـMVP إمكانية إنشاء Workspaces متعددة أو التبديل بينها.
- تظل الكيانات المالية مستقلة داخل الـWorkspace؛ وجودها في Workspace واحدة لا يدمج أرصدة Owners أو Wallets ولا يغير قواعد الإسناد والتوزيع.
- هذا القرار يحدد نطاق البيانات في الإصدار الأول، ولا يعني بناء Multi-tenant SaaS أو صلاحيات معقدة لمساحات متعددة.

### أثر القرار على التصميم والتنفيذ
- يمكن الاحتفاظ بكيان Workspace واحد أو قيمة Workspace ثابتة إذا كان ذلك يخدم سلامة العلاقات، لكن لا حاجة إلى واجهات إدارة أو إنشاء أو تبديل Workspaces في الـMVP.
- يجب أن تكون كل البيانات المالية التابعة للتطبيق ضمن نطاق Workspace الوحيدة، مع استمرار التحقق من علاقات Owner وWallet وFinancial Source وProject.
- أي دعم لتعدد Workspaces مستقبلًا يُعامل كتوسّع معماري مستقل، وليس افتراضًا مطلوبًا في الإصدار الأول.

## اعتماد التوزيع اليدوي لأثر استخدام الأموال المحجوزة — 2026-11-15

### القرار المعتمد
- عند تنفيذ مصروف يتجاوز `Free Balance` ويستخدم جزءًا من الأموال المحجوزة، يحدد المستخدم يدويًا الـGoals التي ستتحمل أثر هذا الاستخدام.
- يحدد المستخدم مبلغ الـFunding Gap المنسوب إلى كل Goal متأثر قبل تأكيد المصروف.
- لا يطبق النظام توزيعًا تلقائيًا بالتناسب أو حسب أقدمية Goal.
- يجب أن يساوي مجموع المبالغ المحددة للـGoals قيمة الجزء الذي يتجاوز `Free Balance`.
- لا يجوز أن يتجاوز المبلغ المنسوب إلى Goal قيمة الحجز القائم والمتاح للتأثر فيها.
- يظل الحجز الأصلي قائمًا ولا ينخفض تلقائيًا بسبب استخدام المال؛ ويسجل النظام Funding Gap وRepayment وفق المبالغ التي أكدها المستخدم.
- يتم تسجيل المصروف وتوزيع أثره على Goals وإنشاء Funding Gaps وRepayments في عملية ذرية واحدة، مع التحقق من الأرصدة وقفل السجلات المالية اللازمة.

### أعمال فنية مفتوحة
- تصميم سجل يربط كل Expense بالـGoals المتأثرة ومبلغ التأثير لكل Goal.
- تحديد كيفية التعامل مع تعديلات/إلغاء المصروف من خلال Reversal أو Adjustment دون حذف الأثر التاريخي.
- منع إنشاء Funding Gap أو Repayment مكرر عند إعادة المحاولة أو تزامن الطلبات.
- اختبار أن مجموع تخصيصات Funding Gap يساوي الجزء المتجاوز للـFree Balance، وأن كل مبلغ لا يتجاوز الحجز المتاح للـGoal.

## اعتماد تمثيل Transfer في النموذج — 2026-11-16

- Transfer نوع مستقل من أنواع Transaction/Business Event، وليس زوجًا من Income وExpense.
- يجب أن يحدد التحويل Financial Source المصدر وFinancial Source الوجهة والمبلغ والعملة والتاريخ والمرجع، مع التحقق من أن المصدر والوجهة صالحان وأنهما يتبعان Owner نفسه وفق السياسة المعتمدة.
- ينشئ Transfer أثرًا محاسبيًا متوازنًا بين حسابي الأصل للمصدر والوجهة، دون التأثير على Income أو Expenses.
- رسوم التحويل، إن وجدت، تسجل Expense مستقلًا مرتبطًا بالـTransfer.
- لا نضيف أنواع Transfer فرعية في الـMVP؛ التفاصيل اللازمة تُحفظ كحقول وبيانات مرتبطة بالعملية.
- يظل تصميم جداول provenance/funding lots وربطها بالتحويلات الجزئية عملًا فنيًا مفتوحًا، مع منع ازدواج احتساب الأموال.
- فروق المطابقة لا تتحول تلقائيًا إلى Income؛ تُعالج بعد تحديد السبب عبر Adjustment أو المعاملة المناسبة، أو تظل عنصر مراجعة غير مالي.

## اعتماد الفصل بين Payable وWallet Allocation — 2026-11-16

- `Payable` يمثل التزامًا على Owner/الجهة الداخلية لصالح `External Party`، ولا ينشئ أو يزيد Wallet Balance تلقائيًا.
- `Wallet` تمثل الأموال المخصصة فعليًا تحت Owner. زيادة رصيدها تتطلب `Allocation Movement` صريحة.
- عند تخصيص مبلغ سبق إثباته كـ Payable إلى Wallet المستفيد، يجب تسجيل التخصيص دون إنشاء Income جديد أو تكرار قيمة الالتزام.
- لا يُنشأ Payable لمجرد أن Owner حصل على نصيب من توزيع داخلي؛ يُستخدم Payable فقط إذا كان هناك التزام مستقل واجب السداد لطرف مقابل.
- مثال قبول: Payable بقيمة 5,000 EGP على Owner = MixCode لصالح External Party = Hamza لا يرفع Wallet حمزة. عند تخصيص المبلغ فعليًا إلى Wallet حمزة، تنشأ Allocation Movement مرتبطة بالمصدر/الحدث الأصلي، وتنعكس في Wallet Balance وFree Balance بعد خصم Reserved Balance.
- حُسم لاحقًا استخدام Party واحدة للشخص أو الجهة، مع ملفات/أدوار منفصلة لـOwner وExternal Party.

### أثر مطلوب على ERD والتنفيذ

- يجب الفصل بين سجلات الالتزامات (Payables/settlements) وحركات تخصيص الأموال إلى Wallets.
- يجب أن يمنع التصميم احتساب نفس القيمة مرتين عند ربط Payable بتخصيص لاحق أو بسداد فعلي.

## اعتماد Party موحد مع أدوار مستقلة — 2026-11-16

### القرار المعتمد

- إنشاء هوية أساسية واحدة `Party` لكل شخص أو جهة داخل النظام.
- يمكن ربط الهوية الواحدة بدور `Owner` ودور `External Party` في الوقت نفسه، دون إنشاء نسختين من بيانات الشخص/الجهة.
- تظل بيانات وعلاقات كل دور منفصلة وظيفيًا: المحافظ والمصادر المالية ترتبط بدور Owner، والذمم والديون تربط الطرف المقابل بدور External Party.
- لا يحل `Party` محل مفاهيم Owner وExternal Party في قواعد الأعمال؛ هوية Party هي الأصل المشترك فقط.

### توجيه ERD

- يجب أن يمثل ERD هوية Party واحدة، وملفات/أدوارًا منفصلة لـ Owner وExternal Party مرتبطة بها.
- يجب منع تكرار هوية الشخص/الجهة عند تفعيل الدورين، مع السماح بوجود Party له دور واحد فقط.
- تبقى أسماء الجداول النهائية، وحقول الهوية، وقواعد تفرد البيانات، وطريقة تمثيل الأدوار تفاصيل تصميمية مفتوحة، على أن تحافظ على القرار أعلاه.




## اعتماد حساب GL مستقل لكل Financial Source — 2026-11-16

### القرار المعتمد

- [x] لكل سجل `Financial Source` حساب مستقل مقابل في `Chart of Accounts`.
- [x] لا تشترك مصادر مالية مختلفة في حساب GL واحد في الـMVP؛ الهدف أن يمكن مراجعة ومطابقة رصيد كل بنك أو محفظة إلكترونية أو نقدية بشكل مستقل.
- [x] أمثلة: NBE، حساب بنكي آخر، Vodafone Cash، وPhysical Cash؛ لكل منها حساب GL مستقل تحت مجموعة الأصول المناسبة.
- [x] العلاقة بين Financial Source وحساب GL علاقة بين كيان تشغيلي وحساب محاسبي، وليسا كيانًا واحدًا.
- [x] لا يستلزم ذلك إنشاء حساب GL لكل Owner أو Wallet أو Project؛ تظل هذه أبعادًا تحليلية منفصلة.

### نقاط التصميم الفني المفتوحة

- [ ] إضافة/تحديد مرجع حساب GL على Financial Source، مع قيد يمنع مشاركة الحساب بين أكثر من Financial Source في الـMVP.
- [ ] تصميم شجرة الحسابات والحسابات الأب المناسبة لمصادر البنوك والمحافظ الإلكترونية والنقدية.
- [ ] تحديد آلية إنشاء حساب GL وربطه عند إنشاء Financial Source، وسياسة تغيير الربط مستقبلًا.
- [ ] ضمان بقاء القيود التاريخية صحيحة عند أرشفة Financial Source أو إيقاف استخدامه.
- [ ] اختبار أن كل حركة تؤثر على حساب GL الخاص بالمصدر الصحيح، وأن تقارير الأرصدة لا تجمع المصدر وحساب GL مرتين.



## اعتماد الإنشاء التلقائي لحساب GL للمصدر المالي — 2026-11-16

### القرار المعتمد
- [x] إنشاء حساب GL مستقل تلقائيًا عند إنشاء كل Financial Source جديد.
- [x] ربط حساب GL بالمصدر المالي تلقائيًا ضمن عملية إنشاء واحدة ذرية؛ لا يُسمح بإنشاء مصدر مالي مكتمل دون حسابه المقابل.
- [x] يحدد نوع المصدر التصنيف المحاسبي والحساب الأب المناسب، ويحدد المستخدم الاسم والبيانات التشغيلية للمصدر.
- [x] لا ينشئ المستخدم حساب GL يدويًا لكل Financial Source.

### تفاصيل فنية ما زالت مفتوحة
- [ ] تحديد قوالب الحسابات والأكواد وقواعد التسمية لكل نوع مصدر.
- [ ] تحديد كيفية التعامل مع تغيير نوع المصدر بعد الإنشاء؛ لا ينبغي نقل القيود التاريخية ضمنيًا.
- [ ] تحديد سياسة أرشفة المصدر وحسابه مع الاحتفاظ بالقيود التاريخية.
- [ ] ضمان ذرية إنشاء Financial Source وحساب GL ومنع الحسابات اليتيمة أو المكررة.



## اعتماد أنواع Financial Source — 2026-11-16

### الأنواع المعتمدة في MVP

- [x] `bank_account`: حساب بنكي.
- [x] `e_wallet`: محفظة إلكترونية.
- [x] `cash`: نقدية فعلية.
- [x] `other`: مصدر مالي آخر.

### أثر القرار

- يحدد النوع الحساب الأب والتصنيف المناسب لحساب GL الذي ينشأ تلقائيًا عند إنشاء Financial Source.
- يظل لكل Financial Source حساب GL مستقل.
- لا يحدد النوع Owner أو Wallet؛ فهذه مفاهيم منفصلة عن مكان وجود المال.
- يمكن أن يحتوي كل نوع على أكثر من مصدر، مثل أكثر من حساب بنكي أو أكثر من محفظة إلكترونية.

### تفاصيل فنية مفتوحة

- [ ] تحديد حقول البيانات الإضافية المناسبة لكل نوع، دون فرض حقول غير لازمة على الأنواع الأخرى.
- [ ] تحديد الحسابات الأب وقوالب GL لكل نوع ضمن شجرة Chart of Accounts.

## اعتماد منع تغيير نوع Financial Source بعد الإنشاء — 2026-11-16

### القرار المعتمد
- [x] لا يمكن تغيير نوع Financial Source بعد إنشائه.
- [x] إذا تم اختيار النوع بصورة خاطئة، تتم أرشفة المصدر القديم وإنشاء Financial Source جديد بالنوع الصحيح.
- [x] تظل جميع المعاملات والقيود المحاسبية والتاريخ المرتبط بالمصدر القديم محفوظة كما هي.
- [x] لا يتم تغيير حساب GL المرتبط أو إعادة تصنيف القيود التاريخية ضمنيًا نتيجة تعديل نوع المصدر.

### أعمال فنية متبقية
- [ ] تحديد ضوابط أرشفة Financial Source مع وجود رصيد أو معاملات أو تسويات مفتوحة.
- [ ] منع استخدام المصدر المؤرشف في معاملات جديدة، مع إتاحته للقراءة والتقارير التاريخية.
- [ ] اختبار أن أرشفة المصدر وإنشاء البديل لا يغيران الأرصدة أو القيود التاريخية ولا يسببان ازدواجًا في الرصيد.

## اعتماد منع أرشفة Financial Source ذي الرصيد — 2026-11-16

### القرار المعتمد
- [x] لا يسمح بأرشفة Financial Source طالما رصيده الدفتري غير صفر.
- [x] يجب تسوية الرصيد ونقله أو معالجته بحركات مالية واضحة قبل الأرشفة؛ لا يتم تصفيره تلقائيًا ولا إنشاء قيد تسوية لمجرد الأرشفة.
- [x] بعد وصول الرصيد إلى صفر، يمكن أرشفة المصدر مع الاحتفاظ بكل معاملاته وقيوده وتاريخه المحاسبي.
- [x] يظل المصدر المؤرشف متاحًا للعرض والتقارير التاريخية، ولا يقبل معاملات جديدة.

### أعمال فنية متبقية
- [ ] تحديد التحقق الدقيق من الرصيد الذي يمنع الأرشفة، بالاعتماد على الرصيد الدفتري وحالة القيود المرحلة.
- [ ] اختبار منع الأرشفة عند وجود رصيد، والسماح بها بعد تسوية الرصيد دون تغيير التاريخ المالي.

## اعتماد البيانات الإضافية الاختيارية لأنواع Financial Source — 2026-11-16

### القرار المعتمد
- [x] يظل لكل Financial Source اسم ونوع أساسيان، مع بيانات إضافية اختيارية حسب نوعه.
- [x] `bank_account`: اسم البنك وآخر أربعة أرقام من الحساب.
- [x] `e_wallet`: مقدم الخدمة ورقم الهاتف المرتبط بالمحفظة.
- [x] `cash`: اسم أو وصف مكان حفظ النقدية.
- [x] `other`: وصف حر للمصدر.
- [x] لا تُجعل البيانات الإضافية إلزامية؛ يمكن إنشاء المصدر بالاسم والنوع فقط.
- [x] لا تُستخدم هذه البيانات لتحديد Owner؛ يظل Owner علاقة مستقلة وإلزامية للمصدر وفق القرار المعتمد سابقًا.

### أعمال فنية متبقية
- [ ] تحديد الحقول الفعلية وطريقة تخزين بيانات كل نوع في ERD، مع تجنب الأعمدة غير المناسبة للأنواع الأخرى.
- [ ] تحديد قواعد التحقق والتنسيق لآخر أربعة أرقام ورقم الهاتف دون افتراض صيغة واحدة لكل مقدمي الخدمة.
- [ ] التأكد من عدم تخزين بيانات حساسة غير لازمة مثل رقم الحساب البنكي كاملًا أو بيانات الدخول.

## اعتماد التوليد التلقائي لأكواد حسابات GL — 2026-11-22

### القرار المعتمد
- [x] يولّد النظام أكواد حسابات GL تلقائيًا وفق مجموعة الحسابات وموقع الحساب في شجرة الحسابات.
- [x] تبدأ المجموعات الرئيسية بأرقام ثابتة؛ مثل Assets = 1 وLiabilities = 2، مع استكمال بقية المجموعات ضمن تصميم Chart of Accounts.
- [x] حساب GL الخاص بـFinancial Source يُنشأ تلقائيًا تحت الحساب الأب المناسب لنوع المصدر، ويُشتق اسمه من اسم Financial Source.
- [x] لا يحتاج المستخدم إلى إدخال كود GL يدويًا عند إنشاء Financial Source.

### أعمال فنية متبقية
- [ ] تحديد نظام الأكواد التفصيلي، وأطوالها، وقواعد الترقيم والتفرعات ومنع التعارض.
- [ ] تحديد الأكواد الافتراضية لكل مجموعة وحساب أب حسب نوع Financial Source.
- [ ] تحديد سياسة ثبات الكود عند إعادة تسمية المصدر أو أرشفته، وضمان عدم تغيير القيود التاريخية.

## اعتماد التصميم المرحلي للنموذج — 2026-11-22

- يعتمد المشروع تنفيذًا مرحليًا: لا يلزم إنشاء كل الجداول والكيانات الموثقة في ERD ضمن الـMVP.
- الأولوية في الـMVP للكيانات والعلاقات اللازمة لإدارة Owners وFinancial Sources وWallets وProjects والحركات والأرصدة وسجلها.
- تظل كيانات Goals والحجوزات والذمم والديون وFunding Gaps وRepayments ضمن مراحل التوسع، ما لم يتضح أن جزءًا منها شرط مباشر لسلامة وظيفة أساسية في المرحلة الأولى.
- لا يجوز تبسيط النموذج بطريقة تؤدي إلى فقدان مصدر الأموال أو خلط Owner أو تكرار احتساب الرصيد أو إتلاف التاريخ المالي.
- عند تصميم الجداول الفعلية، يجب توضيح ما يدخل في Migration الخاصة بالـMVP وما يُترك لمرحلة لاحقة؛ وجود الجدول في هذا المستند لا يعني وجوب تنفيذه فورًا.

## اعتماد نطاق Goals وتكامل MixCode — 2026-11-22

### Goals ضمن الـMVP
- [x] جداول Goals وGoal Funding / Goal Movements اللازمة للحجز والتمويل والتحرير والصرف تدخل ضمن نطاق الـMVP.
- [x] يجب دعم تمويل Goal من عدة Wallets، وحساب Reserved Balance وFree Balance، وربط Expense بالصرف من Goal.
- [x] تطبق قواعد Funding Gap وRepayment المعتمدة عند استخدام أموال محجوزة، مع اختيار المستخدم يدويًا للـGoals المتأثرة.
- [x] Goal Due Date اختياري.

### تكامل العملاء والمشروعات من النظام الأساسي لـMixCode
- [x] external_clients وexternal_projects تمثل مراجع لسجلات يملكها النظام الأساسي لـMixCode، وليست جداول لإدارة العملاء والمشروعات محليًا.
- [x] MixCode هو مصدر الحقيقة لبيانات العميل والمشروع؛ ويحتفظ MixWallet بالـprovider والمعرف الخارجي ولقطة اسم/بيانات مرجعية محدودة عند الحاجة.
- [x] يستخدم MixWallet هذه المراجع لربط المعاملات والتوزيعات والتقارير المالية بالعميل والمشروع.
- [x] التكامل Read-only من منظور بيانات العملاء والمشروعات: لا ينشئ MixWallet هذه السجلات ولا يعدلها ولا يدير حالتها أو تفاصيلها التشغيلية.
- [ ] تحديد واجهة التكامل والمصادقة وآلية المزامنة والتعامل مع السجلات غير النشطة أو المحذوفة.
- [ ] تحديد أقل مجموعة حقول مرجعية يتم نسخها محليًا، مع الحفاظ على السجل المالي حتى إذا اختفى المرجع من النظام المصدر.

هذا الاعتماد يحسم نطاق الوظيفة، ولا يحسم بعد طريقة تنفيذ التكامل أو تصميم تفاصيل المزامنة.

## اعتماد حدود مزامنة MixCode المالية — 2026-11-22

- [x] التكامل يقرأ بيانات العملاء والمشروعات المرجعية فقط من نظام MixCode الأساسي.
- [x] لا تتم مزامنة أو استيراد الفواتير أو المدفوعات أو أي سجلات مالية من النظام الأصلي.
- [x] تُنشأ Income وExpense يدويًا داخل MixWallet، ويمكن ربط كل حركة بمرجع العميل والمشروع الخارجي.
- [x] لا تُنشأ Transactions أو Journal Entries تلقائيًا نتيجة مزامنة بيانات العملاء والمشروعات.
- [x] تحتفظ جداول external_clients وexternal_projects بالمعرفات والبيانات المرجعية اللازمة للربط، بينما تظل الحركات المالية محلية في MixWallet.
- [ ] يجب أن يكون مسار المزامنة منفصلًا عن مسار تسجيل وترحيل المعاملات المالية، وألا يؤدي فشل المزامنة أو إعادة المحاولة إلى إنشاء حركة مالية.

## اعتماد أسلوب مزامنة مراجع MixCode — 2026-11-22

- [x] دعم مزامنة دورية تلقائية لسجلات external_clients وexternal_projects.
- [x] دعم تشغيل المزامنة يدويًا عند الطلب.
- [x] يجب أن تكون عمليات المزامنة آمنة عند التكرار (idempotent)، وألا تنشئ حركات أو قيودًا مالية.
- [ ] تحديد آلية الجدولة والفاصل الزمني، وحالة كل عملية مزامنة، وسجل الأخطاء وإعادة المحاولة.

## دورة حياة مراجع العملاء والمشروعات الخارجية — 2026-11-22

- [x] الاحتفاظ بسجلات external_clients وexternal_projects حتى إذا حُذفت أو عُطلت في MixCode.
- [x] تظل المراجع التاريخية متاحة للعرض والتقارير والحركات المرتبطة بها.
- [x] لا تظهر السجلات المحذوفة أو غير النشطة كخيارات افتراضية لربط حركات جديدة.
- [x] لا تؤدي إزالة السجل من المصدر إلى حذف العلاقات التاريخية أو المعاملات المالية في MixWallet.
- [ ] تحديد الحقول والحالات الفنية التي تميز السجل النشط والمفقود/المحذوف وآلية تحديثها بالمزامنة.

## سياسة تحديث بيانات العملاء والمشروعات الخارجية — 2026-11-22

- [x] مزامنة تحديثات بيانات العملاء والمشروعات من MixCode إلى المراجع المحلية في MixWallet تلقائيًا.
- [x] MixCode هو مصدر الحقيقة للبيانات المرجعية المستوردة؛ لا يحرر المستخدم هذه الحقول محليًا.
- [x] تحديث بيانات العرض لا يغير المعرف الخارجي الثابت ولا يفك الارتباطات التاريخية بالحركات والتقارير.
- [ ] تحديد قائمة الحقول المتزامنة، ومفتاح المطابقة الثابت، وسياسة التعامل مع التعارضات وتغيّر المعرفات أثناء التصميم.

## لقطات البيانات المرجعية على الحركات — 2026-11-22

- [x] تحفظ الحركة المالية اسم العميل واسم المشروع كما كانا وقت تسجيل الحركة، عند وجود ارتباط بهما.
- [x] يظل الربط المرجعي قائمًا على المعرف الخارجي الثابت، وليس على الاسم.
- [x] تحديث الاسم في MixCode يحدث المرجع المحلي الحالي فقط ولا يعدل لقطات أسماء الحركات السابقة.
- [x] يمكن إظهار الاسم التاريخي والاسم الحالي معًا في الواجهات والتقارير عند الحاجة.
- [ ] تحديد أعمدة snapshot المناسبة وسياسة العرض ضمن التصميم الفني.

## إدارة ومراقبة مزامنة MixCode — 2026-11-22

- [x] إضافة صفحة مستقلة لإدارة ومتابعة مزامنة العملاء والمشروعات ضمن MVP.
- [x] عرض آخر وقت مزامنة، والموعد القادم، والحالة الحالية.
- [x] عرض ملخص أعداد السجلات المضافة والمحدثة، وأخطاء أو حالات الفشل.
- [x] إتاحة تشغيل المزامنة يدويًا من الصفحة (Sync Now).
- [ ] تحديد بنية سجل المزامنة وتفاصيل محاولات التشغيل والاحتفاظ بالأخطاء ضمن التصميم الفني.

## جدول مزامنة MixCode — 2026-11-22

- [x] تشغيل المزامنة الدورية تلقائيًا مرة واحدة يوميًا.
- [x] السماح بتشغيل مزامنة يدوية إضافية في أي وقت.
- [ ] تحديد وقت التشغيل والمنطقة الزمنية، وسياسة إعادة المحاولة عند الفشل ضمن التصميم الفني.


## سياسة إعادة محاولة مزامنة MixCode — 2026-11-22

- [x] إعادة المحاولة تلقائيًا عند فشل المزامنة المؤقت، بعدد محدود من المحاولات.
- [x] حفظ نتيجة التشغيل والمحاولات والأخطاء بما يسمح بعرضها في صفحة سجل المزامنة.
- [x] يجب أن تكون عمليات upsert للمراجع الخارجية آمنة عند التكرار، وألا تنشئ أي Transactions أو Journal Entries.
- [ ] تحديد حقول سجل التشغيل والمحاولات، وعدد المحاولات والفواصل الزمنية، وتصنيف الأخطاء القابلة لإعادة المحاولة.
- [ ] تحديد سلوك الإيقاف النهائي والتنبيه بعد استنفاد المحاولات، مع إبقاء Sync Now متاحًا.


## اختيار العميل تلقائيًا من مشروع MixCode — 2026-11-22

- [x] الحركة المالية المرتبطة بمشروع MixCode تشير إلى المشروع المرجعي، ويُستمد العميل المرتبط به تلقائيًا من علاقة المشروع بالعميل في المصدر.
- [x] لا يُدخل المستخدم معرف العميل بصورة مستقلة عند اختيار مشروع مرتبط بعميل.
- [x] تُحفظ لقطتا اسم المشروع واسم العميل وقت تسجيل الحركة، مع الاحتفاظ بالمراجع الخارجية الثابتة.
- [ ] تحديد تمثيل علاقة المشروع بالعميل في البيانات المرجعية، وسلوك المشروع الذي لا يملك عميلًا أو يملك ارتباطًا غير مكتمل.


## اشتراط المشروع عند ربط حركة بعميل MixCode — 2026-11-22

- [x] لا تدعم علاقة الحركة المالية بعميل MixCode مباشرةً دون مشروع.
- [x] عند ربط الحركة ببيانات MixCode، تكون العلاقة الأساسية مع المشروع، ويُستمد العميل من علاقة المشروع بالعميل في البيانات المرجعية.
- [x] تظل مراجع العميل والمشروع ولقطات اسميهما وقت الحركة محفوظة لأغراض التاريخ والتقارير.
- [ ] تحديد تمثيل القيد والتحقق الذي يمنع حفظ client reference للحركة دون project reference.
- [ ] تحديد معالجة المبالغ المقدمة غير المرتبطة بمشروع، مع عدم افتراض عميل أو مشروع غير محدد.

## اعتماد تسجيل دفعات إيراد المشروع كحركات مستقلة — 2026-11-22

- [x] يمكن تسجيل أكثر من دفعة إيراد للمشروع نفسه.
- [x] كل دفعة تُسجل كحركة Income مستقلة بتاريخها ومبلغها ووصفها، ويمكن ربطها بالمشروع المختار.
- [x] العربون والدفعة المقدمة والدفعات اللاحقة لا تحتاج أنواع معاملات خاصة؛ تظل Income عادية، ويُوضح وصفها طبيعة الدفعة.
- [x] يجمع تقرير المشروع حركات الإيراد المرتبطة به لعرض إجمالي المقبوضات، مع الاحتفاظ بتفاصيل كل دفعة على حدة.
- [x] لا نعدل حركة إيراد سابقة لإضافة دفعة جديدة، ولا نسجل إجمالي المشروع مرة واحدة بدل الدفعات الفعلية.
- [ ] تحديد تفاصيل عرض ملخص الدفعات وربطها بتقرير المشروع أثناء تصميم الواجهات والتقارير.
- [ ] إضافة اختبارات لتعدد الدفعات، وتجميع إجمالي المشروع، والحفاظ على استقلال كل حركة وعدم تكرار احتسابها.

## اعتماد تسجيل المبالغ المرتجعة للعملاء كحركات مستقلة — 2026-11-22

- [x] إذا تم رد جزء من دفعة سبق تحصيلها من العميل، يُسجل المبلغ المرتجع كحركة `Expense` مستقلة.
- [x] ترتبط حركة الرد بالمشروع نفسه عند انطباق ذلك، ويُكتب وصف واضح مثل «رد جزء من دفعة العميل».
- [x] تظل حركة `Income` الأصلية محفوظة دون تعديل أو تخفيض.
- [x] يعرض تقرير المشروع إجمالي الإيرادات والمبالغ المرتجعة وصافي المقبوضات، مع إظهار كل حركة بتاريخها ومبلغها.
- [x] لا يُسجل رد المبلغ كتعديل على الإيراد الأصلي، ولا يُحتسب مرة ثانية خارج حركة المصروف المستقلة.
- [ ] تحديد تفاصيل تصنيف وعرض مصروفات رد أموال العملاء في تقارير المشروع أثناء تصميم التقارير.
- [ ] إضافة اختبارات تحفظ الإيراد الأصلي، وتسجل الرد كمصروف مستقل، وتتحقق من صافي المقبوضات وعدم ازدواج الأثر المالي.

## اعتماد عدم تتبع قيمة التعاقد والخصومات في MixWallet — 2026-11-22

- [x] لا يتابع MixWallet قيمة المشروع التعاقدية أو المبلغ المتفق على تحصيله من العميل.
- [x] لا يدير النظام الخصومات التجارية أو يحسب أثرها على قيمة المشروع.
- [x] يقتصر التتبع المالي للمشروع على الحركات الفعلية المسجلة داخل MixWallet: الإيرادات المحصلة، والمصروفات، والمبالغ المرتجعة.
- [x] لا تُنشأ حركة مالية أو قيمة إيراد افتراضية لمجرد وجود اتفاق أو خصم تجاري.
- [ ] التأكد من اقتصار حقول وتقارير المشروع على البيانات المالية الفعلية، وعدم إضافة حقول لقيمة التعاقد أو الخصومات ضمن MVP.

## اعتماد تصحيح الحركات المالية بعد الحفظ — 2026-11-22

- [x] لا يسمح بتعديل أو حذف حركة مالية بعد حفظها/ترحيلها.
- [x] تصحيح الحركة الخاطئة يكون بحركة عكسية مستقلة تلغي أثر الحركة الأصلية، مع الاحتفاظ بالحركة الأصلية وسجلها.
- [x] بعد العكس، تُسجل حركة جديدة بالقيمة والبيانات الصحيحة.
- [x] يجب ربط الحركة العكسية بالحركة الأصلية وتوضيح سبب العكس، مع حفظ منفذ العملية وتوقيتها.
- [x] لا يؤدي العكس إلى محو التاريخ أو تعديل الحركة الأصلية.
- [ ] تحديد قواعد العكس الجزئي والكلي، وحالات السماح بالعكس بعد استخدام الحركة في عمليات لاحقة، وضوابط الصلاحيات والذرية والاختبارات أثناء التصميم الفني.

## توضيح نطاق MixWallet — متابعة مالية مبسطة وليست محاسبة شركة

- MixWallet أداة داخلية لتسهيل تسجيل ومتابعة الأموال اليومية، وليس نظام محاسبة رسميًا أو ERP للشركة.
- الهدف العملي هو معرفة: الدخل الذي تم تسجيله، ومصدره، وأين توجد الأموال، ولمن ننسبها داخليًا، والمصروفات، والحجوزات والأهداف، والمبالغ المتبقية.
- لا نفترض وجود قواعد محاسبية لتوزيع أرباح الشركة أو احتساب مستحقات الملاك أو إعداد قوائم مالية رسمية.
- عند تسجيل دخل، يُسجل المبلغ في Wallet المستقبلة. ويمكن توزيع أجزاء منه اختياريًا على Wallets نشطة أخرى؛ والمتبقي يظل في Wallet المستقبلة، دون نسب افتراضية أو Unallocated إضافي.
- أي تفاصيل محاسبية متقدمة لا تُضاف إلا إذا كانت ضرورية مباشرة لصحة تسجيل الأموال ومنع ازدواج احتسابها أو فقدان تاريخها.


## اعتماد توزيع دخل مشروعات MixCode من شاشة التسجيل — 2026-11-22

- [x] تدعم عملية Income إدخال إجمالي الإيراد وتفاصيل توزيعه على Owners ضمن عملية تسجيل واحدة.
- [x] في إيرادات مشروعات MixCode، تُحسب حصة Owner الخاص بـMixCode باعتبارها المتبقي: إجمالي الإيراد ناقص مجموع الحصص التي أدخلها المستخدم لبقية Owners.
- [x] مثال: إجمالي 50، Hamza = 20، Alaa = 20، MixCode = 10.
- [x] يجب أن تكون الحصة المتبقية غير سالبة، وألا يتجاوز مجموع الحصص المدخلة إجمالي الإيراد.
- [x] تُحفظ تفاصيل التوزيع مرتبطة بمعاملة Income الأصلية، ولا تُنشأ معاملات Expense أو Income إضافية لتمثيل حصص الملاك.
- [x] أسلوب توزيع المبلغ الوارد متاح عند تسجيل أي مبلغ في أي Wallet، ولا يقتصر على مشروعات MixCode.
- [ ] تحديد تمثيل التوزيع في الجداول والقيود والواجهة، مع ضمان أن الأثر المالي يُرحّل مرة واحدة وأن مجموع الحصص يساوي إجمالي الإيراد.


## اعتماد إدخال توزيع كل إيراد يدويًا دون نسب محفوظة — 2026-11-22

- [x] التوزيع اليدوي الاختياري متاح لأي مبلغ وارد إلى أي Wallet، دون نسب أو قواعد افتراضية.
- [x] لا تُحسب حصة MixCode أو أي Owner آخر تلقائيًا كمتبقٍ؛ أي تخصيص يُدخله المستخدم، والجزء غير المخصص يظل في Wallet المستقبلة.
- [x] يُحفظ التوزيع الفعلي لكل حركة دون إنشاء Income أو Expense مكرر.


## توسيع أسلوب توزيع المبالغ الواردة ليشمل أي Wallet — 2026-11-22

- [x] عند تسجيل مبلغ وارد إلى أي Wallet، يمكن للمستخدم اختيار تخصيص أجزاء من المبلغ إلى Wallet أخرى أو أكثر، سواء كانت Wallet ثانية أو ثالثة أو عددًا أكبر.
- [x] التوزيع اختياري؛ يمكن ترك المبلغ كله في Wallet المستقبلة أو توزيع جزء منه على Wallets أخرى.
- [x] مجموع المبالغ المخصصة إلى Wallets الأخرى لا يجوز أن يتجاوز إجمالي المبلغ الوارد.
- [x] أي مبلغ لا يتم تخصيصه إلى Wallet أخرى يظل في Wallet المستقبلة.
- [x] يُسجل المبلغ الوارد مرة واحدة، وتُسجل التخصيصات كجزء من نفس عملية الإدخال دون إنشاء Income أو Expense مكرر أو خصم المبلغ مرتين.
- [x] هذا أسلوب عام لتوزيع المبلغ الوارد بين Wallets، ولا يتطلب نسبًا ثابتة أو قواعد توزيع محفوظة؛ تُدخل المبالغ يدويًا عند كل عملية.
- [ ] تنفيذ واجهة إدخال المبلغ الوارد والتخصيصات المتعددة، والتحقق من ألا يتجاوز مجموعها المبلغ الأصلي، واختبار صحة الأرصدة وعدم ازدواج الاحتساب.


## اختيار المالك ثم المحفظة عند توزيع المبلغ الوارد — 2026-11-22

- [x] عند إضافة جزء من المبلغ الوارد إلى جهة أخرى، يختار المستخدم Owner أولًا، ثم يختار Wallet تابعة لهذا الـOwner.
- [x] يمكن توزيع المبلغ على عدة Owners، ويمكن اختيار أكثر من Wallet عند الحاجة، بما فيها عدة Wallets تابعة لنفس Owner.
- [x] اختيار الـOwner يحدد المحافظ المتاحة للاختيار؛ لا يُفترض وجود محفظة واحدة فقط لكل Owner.
- [ ] تنفيذ اختيار متتابع Owner ثم Wallet، مع إظهار محافظ الـOwner المختار فقط والتحقق من مجموع التخصيصات مقابل المبلغ الوارد.


## منع تكرار المحفظة داخل توزيعات المبلغ الوارد — 2026-11-22

- [x] لا يجوز اختيار نفس الـWallet أكثر من مرة ضمن توزيعات عملية إدخال واحدة.
- [x] عند إضافة سطر توزيع جديد، تُستبعد المحافظ التي سبق اختيارها في العملية نفسها من خيارات الاختيار.
- [ ] تطبيق منع التكرار على مستوى الواجهة والتحقق الخلفي، مع اختبار عدم إمكانية تجاوز القاعدة بطلب مباشر.


## التوزيع اختياري بالكامل عند تسجيل المبلغ الوارد — 2026-11-22

- [x] لا يشترط إضافة أي توزيعات عند تسجيل مبلغ وارد؛ يمكن تسجيل المبلغ كاملًا في الـWallet المستقبلة دون تخصيص أجزاء لمحافظ أخرى.
- [x] إذا أُضيفت توزيعات، يجب ألا يتجاوز مجموعها إجمالي المبلغ الوارد، ويظل المتبقي في الـWallet المستقبلة.
- [ ] اختبار مساري التسجيل دون توزيعات ومع توزيعات جزئية أو متعددة.


## استبعاد المحفظة المستقبلة من وجهات التوزيع — 2026-11-22

- [x] تُستبعد الـWallet المستقبلة للمبلغ من قائمة المحافظ المتاحة للتوزيع في العملية نفسها؛ لا يمكن اختيارها كسطر توزيع.
- [x] يُحتفظ بالجزء غير المخصص تلقائيًا في الـWallet المستقبلة، دون إضافة سطر توزيع لها.
- [ ] تطبيق الاستبعاد والتحقق منه في الواجهة والخلفية، مع اختبار عدم إمكانية تمرير الـWallet المستقبلة كوجهة توزيع.


## وجهات التوزيع تقتصر على المحافظ النشطة — 2026-11-22

- [x] عند توزيع مبلغ وارد، لا تظهر ضمن وجهات التوزيع إلا المحافظ النشطة.
- [x] المحافظ المؤرشفة لا يمكن اختيارها لاستقبال تخصيصات جديدة، مع بقاء الحركات والتخصيصات التاريخية المرتبطة بها محفوظة وقابلة للعرض.
- [ ] تطبيق فلترة المحافظ النشطة والتحقق منها في الواجهة والخلفية.


## قصر التوزيع على Owners غير Owner المحفظة المستقبلة — 2026-11-22

- [x] لا يُسمح بتخصيص جزء من المبلغ إلى Wallet أخرى تتبع نفس Owner الخاص بالـWallet المستقبلة؛ يُعتبر المبلغ المتبقي في المحفظة المستقبلة هو نصيب هذا الـOwner، ولا نضيف مسارًا إضافيًا لنقل أمواله بين محافظه ضمن شاشة تسجيل الدخل.
- [x] وجهات التوزيع تكون محافظ نشطة تابعة لـOwners آخرين فقط، مع اختيار Owner أولًا ثم Wallet التابعة له.
- [x] يظل بالإمكان إضافة أكثر من وجهة توزيع، بشرط اختلاف الـWallets وعدم تكرارها، وألا تكون أي منها المحفظة المستقبلة أو تابعة لـOwner المحفظة المستقبلة.
- [ ] تطبيق قيد اختلاف Owner وجهة التوزيع عن Owner المحفظة المستقبلة في الواجهة والخلفية واختباره.


## السماح بتوزيع المبلغ على عدة محافظ للـOwner نفسه — 2026-11-22

- [x] يمكن اختيار أكثر من Wallet نشطة تابعة لنفس Owner آخر ضمن عملية توزيع المبلغ الوارد الواحدة.
- [x] يظل اختيار Owner أولًا ثم Wallet التابعة له؛ ويمكن تكرار اختيار نفس Owner في أسطر توزيع مختلفة لاختيار محافظ أخرى تابعة له.
- [x] لا يجوز تكرار نفس Wallet، ولا اختيار Wallet المحفظة المستقبلة أو أي Wallet تابعة لـOwner المحفظة المستقبلة.
- [x] كل Wallet وجهة تستقبل المبلغ المحدد لها، ويظل مجموع التخصيصات ضمن إجمالي المبلغ الوارد، والمتبقي تلقائيًا في المحفظة المستقبلة.
- [ ] تنفيذ واختبار السماح بتكرار Owner مع اختلاف Wallet، مع استمرار منع تكرار Wallet والتحقق من إجمالي التخصيصات.


## متطلب بيانات: رسوم التحصيل المخصومة قبل إيداع الدخل — 2026-11-22

عند تسجيل Income إجمالي مع رسوم خصمها البنك أو مقدم الدفع قبل وصول الصافي، يجب أن يدعم النموذج تسجيل:
- إجمالي المبلغ الذي دفعه العميل كـ Income.
- رسوم التحصيل كـ Expense مستقلة مرتبطة بعملية الدخل/التحصيل.
- صافي المبلغ الذي وصل فعليًا إلى Financial Source.

مثال القبول: إجمالي الدخل 1,000 EGP، ورسوم التحصيل 10 EGP، والإيداع الفعلي 990 EGP. يجب أن تظهر تقارير الدخل 1,000، والمصروفات 10، ورصيد المصدر يزيد 990 فقط.

**قيد تصميم مهم:** لا تُنشئ معالجة Expense الرسوم خصمًا ثانيًا من Financial Source بعد أن يكون الصافي 990 هو المبلغ الذي وصل إليه بالفعل. يظل اختيار التمثيل الدقيق للعلاقة بين الدخل والرسوم والإيداع ضمن التصميم الفني، مع الحفاظ على اتزان القيود ومنع ازدواج الأثر.


## متطلب بيانات: الرسوم البنكية والخدمية الثابتة — 2026-11-22

الرسوم البنكية أو رسوم الخدمة الدورية التي لا ترتبط بعملية دخل أو Transfer محددة تُسجل كـ Expense مستقلة عادية.

يجب أن يتيح نموذج المصروف للمستخدم:
- اختيار Owner الذي يريد نسبة المصروف إليه.
- اختيار Wallet التابعة لذلك Owner التي يريد تحميل المصروف عليها.
- اختيار Owner وWallet يدويًا بحرية؛ لا يتم فرضهما تلقائيًا من اسم البنك أو مقدم الخدمة.

يجب أن يحافظ التنفيذ على صحة رصيد Financial Source الذي خرجت منه الرسوم، مع عدم افتراض أن Owner المصدر أو Wallet بعينها هما بالضرورة الاختيار المقصود للمستخدم. تفاصيل الربط بين مصدر الدفع والتخصيص المختار تُحسم فنيًا.


## متطلب بيانات: Expense واحدة على Owner وWallet واحدة — 2026-11-22

كل حركة Expense عادية ترتبط بـOwner واحد وWallet واحدة فقط.

- لا تحتوي حركة المصروف الواحدة على عدة Owners أو عدة Wallets.
- لا تُنشأ تفاصيل توزيع متعددة للمصروف من نموذج تسجيله.
- يجب أن تتبع Wallet المختارة الـOwner المختار.
- يختلف ذلك عن تخصيص أجزاء المبلغ الوارد إلى عدة Wallets عند تسجيل Income؛ لا تُعمم قاعدة Income على Expense.

يجب فرض هذه القاعدة في التحقق الخلفي، وليس في الواجهة فقط.

## اعتماد علاقة Expense بمشروع MixCode — 2026-11-22

- يمكن أن يحمل سجل Transaction من النوع Expense مرجع مشروع MixCode اختياريًا.
- عند وجود Project reference، يُستمد Client reference من علاقة المشروع بالعميل في البيانات المرجعية المتزامنة؛ لا يُدخل أو يُختار العميل بصورة مستقلة.
- لا يُسمح بوجود Client reference لحركة Expense دون Project reference.
- يظل كل Expense مرتبطًا بـOwner واحد وWallet واحدة فقط، مع التحقق من تبعية Wallet للـOwner المختار.
- يجب أن تحتفظ الحركة بلقطات أسماء المشروع والعميل وقت التسجيل، مع بقاء المراجع الخارجية الثابتة لأغراض التاريخ والتقارير.
- تدخل مصروفات المشروع، بما فيها المبالغ المرتجعة للعملاء، في تجميع تقرير المشروع دون تعديل أو إعادة احتساب Income الأصلي.

## متطلب بيانات: تسجيل Expense مع اختيار Financial Source — القرار المعتمد

- يرتبط كل Expense بـOwner واحد وWallet واحدة وFinancial Source واحد فقط.
- يختار المستخدم Financial Source الذي خرجت منه الأموال فعليًا، بشكل مستقل عن Owner وWallet اللذين يُنسب إليهما المصروف.
- لا يُشترط تطابق Owner الخاص بالمصدر مع Owner المختار للمصروف؛ ولا يُستنتج أحدهما من الآخر.
- إذا تم سداد فاتورة واحدة من عدة مصادر، تُسجل حركات Expense منفصلة لكل مصدر مع مرجع مشترك اختياري.
- يجب أن يحافظ تصميم الحركات والقيود وروابط منشأ الأموال على أرصدة Financial Sources بصورة صحيحة؛ ويكون Financial Source محددًا صراحةً في كل Expense وفق القرار المعتمد.

## اعتماد مرجع Financial Source في Expense — 2026-11-22

- يحمل سجل Expense مرجعًا إلزاميًا إلى Financial Source الذي خرجت منه الأموال فعليًا.
- يحتفظ Expense كذلك بمرجع Owner واحد وWallet واحدة تابعة له، ويظل اختيار Owner/Wallet مستقلًا عن Owner الخاص بالمصدر المالي.
- لا يُستنتج Owner أو Wallet من Financial Source؛ يجب حفظ الأبعاد الثلاثة كما اختارها المستخدم.
- يجب أن ينعكس Expense على رصيد Financial Source المحدد مرة واحدة فقط، دون ازدواج خصم، مع بقاء إسناد المصروف إلى Owner/Wallet المختارين.
- في MVP، يُحدد Financial Source واحد لكل Expense؛ لا نفترض تقسيم الحركة الواحدة على عدة مصادر.
- تظل علاقة المشروع الاختيارية مستقلة عن هذه المراجع: يمكن ربط Expense بمشروع MixCode مع الاحتفاظ بـOwner وWallet وFinancial Source المحددين.

## قيد مصدر مالي واحد لكل Expense — 2026-11-22

- يحمل كل سجل Expense مرجعًا واحدًا فقط إلى Financial Source.
- لا تُنشأ عدة روابط مصادر مالية داخل Expense واحدة ولا يُجزأ مبلغها على مستوى المصدر.
- عند الدفع من أكثر من مصدر، تُمثل الدفعات بحركات Expense مستقلة، ويمكن ربطها بمرجع/وصف مشترك للفاتورة الأصلية عند الحاجة.
- يظل لكل حركة Owner واحد وWallet واحدة، مع استقلال اختياراتهما عن Financial Source.

## متطلب بيانات: تصنيف كل Expense — 2026-11-22

- يجب أن يرتبط كل سجل `Expense` بتصنيف واحد مطلوب يختاره المستخدم.
- يُستخدم التصنيف في تجميع المصروفات والتقارير، ويظل وصف الحركة النصي حقلًا مستقلًا للتفاصيل.
- أمثلة أولية غير نهائية: تشغيل، رواتب، استضافة وسيرفرات، مواصلات، رسوم بنكية، مشتريات، أخرى.
- لا يغيّر تصنيف Expense علاقاتها المالية أو مراجع Owner وWallet وFinancial Source وProject.
- يجب أن يتيح نموذج البيانات ربط كل Expense بتصنيف واحد من قائمة تصنيفات قابلة للإدارة، مع فصلها عن تصنيفات Income.

## متطلب بيانات: تصنيفات Expense قابلة للإدارة — 2026-11-22

- تُدار تصنيفات المصروفات داخل النظام، مع دعم إضافة تصنيف وتعديل تصنيف موجود.
- يرتبط كل سجل Expense بتصنيف واحد.
- يجب الاحتفاظ بسلامة المراجع التاريخية عند تعديل التصنيف؛ لا تُحسم هنا آلية حذف أو أرشفة تصنيف سبق استخدامه.

## اعتماد أرشفة تصنيفات المصروفات — 2026-11-22

- [x] يمكن أرشفة تصنيف مصروفات سبق استخدامه بدل حذفه نهائيًا.
- [x] التصنيف المؤرشف لا يظهر ضمن اختيارات تسجيل المصروفات الجديدة.
- [x] تظل الحركات القديمة مرتبطة بالتصنيف المؤرشف، ويظل التصنيف ظاهرًا في السجل والتقارير التاريخية.
- [x] لا تؤدي الأرشفة إلى تعديل أو حذف أي حركة مالية سابقة.
- [ ] تنفيذ حالة أرشفة للتصنيفات، مع فلترة التصنيفات النشطة في نماذج المصروفات وإتاحة عرض المؤرشف في الإدارة والتاريخ.

## اعتماد تصنيفات مستقلة للإيرادات والمصروفات — 2026-11-22

- [x] استخدام التصنيفات مع حركات Income وExpense.
- [x] لكل نوع حركة قائمة تصنيفات مستقلة؛ تصنيفات الإيرادات منفصلة عن تصنيفات المصروفات.
- [x] تظل قواعد إدارة التصنيفات المعتمدة سارية: يمكن إضافة التصنيفات وتعديلها وأرشفتها.
- [x] التصنيف المؤرشف لا يُتاح للحركات الجديدة، مع الاحتفاظ بارتباط الحركات السابقة به وظهوره في السجلات والتقارير التاريخية.
- [x] حُسم إلزام اختيار تصنيف نشط واحد لكل Income، مع فصل قائمة Income عن قائمة Expense.
- [ ] تنفيذ إدارة القائمتين والتحقق من النوع والنشاط في الواجهة والخلفية.

## اعتماد إلزامية تصنيف الإيرادات — 2026-11-22

- [x] يجب اختيار تصنيف واحد نشط عند تسجيل كل حركة Income.
- [x] لا يمكن حفظ Income جديدة دون تصنيف.
- [x] تظل تصنيفات Income مستقلة عن تصنيفات Expense، ولا يمكن استخدام تصنيف من نوع الحركة الآخر.
- [ ] تنفيذ التحقق من وجود تصنيف نشط وصحيح النوع عند التسجيل، مع اختبار رفض الحفظ دون تصنيف أو بتصنيف مؤرشف أو من النوع الآخر.

## اعتماد التصنيفات الرئيسية والفرعية — 2026-11-22

- [x] دعم تصنيفات رئيسية وفرعية لكل من Income وExpense.
- [x] يظل لكل نوع حركة هيكل تصنيفات مستقل؛ لا تختلط تصنيفات الإيرادات بتصنيفات المصروفات.
- [x] مستوى التصنيف محدود بمستويين فقط: تصنيف رئيسي، وتحته تصنيفات فرعية مباشرة؛ لا يُسمح بتصنيف فرعي داخل تصنيف فرعي.
- [x] يمكن إسناد الحركة إلى التصنيف الرئيسي مباشرة، أو إلى تصنيف فرعي محدد.
- [x] تظل قواعد الإضافة والتعديل والأرشفة والترتيب اليدوي سارية على التصنيفات الرئيسية والفرعية.
- [x] لا يُسمح بنقل التصنيف الفرعي من تصنيف رئيسي إلى آخر بعد إنشائه؛ لتجنب تغيير التجميع والعلاقات التاريخية بصورة قد تسبب التباسًا.
- [ ] تنفيذ بنية التصنيفات بمستويين فقط: رئيسي وفرعي مباشر، ومنع إنشاء مستوى ثالث.

## اعتماد إمكانية اختيار التصنيف الرئيسي مباشرة — 2026-11-22

- [x] يمكن إسناد حركة Income أو Expense إلى تصنيف رئيسي مباشرة، حتى لو كان يحتوي على تصنيفات فرعية.
- [x] يمكن بدلًا من ذلك اختيار تصنيف فرعي محدد.
- [x] لا يُشترط اختيار تصنيف فرعي لمجرد وجود تصنيفات فرعية تحت التصنيف الرئيسي.
- [ ] تنفيذ اختيار التصنيف الرئيسي أو الفرعي في نموذج الحركة، مع الحفاظ على التجميع الهرمي في التقارير.

## اعتماد أرشفة التصنيف الرئيسي مع جميع فروعه — 2026-11-22

- [x] عند أرشفة تصنيف رئيسي، تتم أرشفة جميع التصنيفات الفرعية التابعة له تلقائيًا ضمن نفس الإجراء.
- [x] لا يلزم أرشفة كل تصنيف فرعي يدويًا قبل أرشفة التصنيف الرئيسي.
- [x] تظل التصنيفات الرئيسية والفرعية المؤرشفة محفوظة ومرتبطة بالحركات السابقة، وتظل قابلة للعرض في السجلات والتقارير التاريخية.
- [x] لا تؤثر الأرشفة المتتابعة على الحركات المالية السابقة ولا تحذف بياناتها.
- [ ] تنفيذ أرشفة ذرية للتصنيف الرئيسي وجميع فروعه، مع منع ظهور أي منها في اختيارات الحركات الجديدة والتحقق من الحفاظ على المراجع التاريخية.

## اعتماد استعادة التصنيف الرئيسي مع جميع فروعه — 2026-11-22

- [x] عند إلغاء أرشفة تصنيف رئيسي، تتم إعادة تفعيل جميع التصنيفات الفرعية التي أُرشفت معه تلقائيًا.
- [x] تتم استعادة التصنيف الرئيسي وفروعه التابعة ضمن إجراء واحد.
- [x] تعود التصنيفات المستعادة للاختيار في الحركات الجديدة، مع بقاء ارتباط الحركات التاريخية كما هو.
- [ ] تنفيذ استعادة ذرية للتصنيف الرئيسي وفروعه، مع اختبار اتساق حالة الأرشفة وعدم تغيير المراجع التاريخية.

## اعتماد الترتيب اليدوي لتصنيفات الإيرادات والمصروفات — 2026-11-22

- [x] يمكن للمستخدم ترتيب التصنيفات يدويًا بالسحب والإفلات بدل فرض الترتيب الأبجدي.
- [x] يُحفظ ترتيب تصنيفات Income بصورة مستقلة عن ترتيب تصنيفات Expense.
- [x] داخل كل قائمة، يمكن ترتيب التصنيفات الرئيسية يدويًا، وكذلك ترتيب التصنيفات الفرعية داخل التصنيف الرئيسي التابع لها.
- [x] ترتيب العرض تنظيمي فقط؛ لا يغيّر تصنيف الحركة أو أثرها المالي أو ارتباطاتها التاريخية.

## اعتماد منع نقل التصنيف الفرعي — 2026-11-22

- [x] لا يمكن نقل التصنيف الفرعي من تصنيف رئيسي إلى تصنيف رئيسي آخر بعد إنشائه.
- [x] يظل التصنيف الفرعي مرتبطًا بتصنيفه الرئيسي الأصلي طوال فترة وجوده.
- [x] إذا احتجنا تصنيفًا فرعيًا تحت تصنيف رئيسي مختلف، ننشئ تصنيفًا فرعيًا جديدًا هناك بدل نقل التصنيف القديم.
- [x] لا يؤثر هذا القيد على ترتيب التصنيفات الفرعية داخل التصنيف الرئيسي نفسه.
- [x] تظل الحركات التاريخية مرتبطة بالتصنيف الذي اختير لها وقت التسجيل، دون تغيير نتيجة إعادة تنظيم التصنيفات.

## اعتماد تعديل اسم التصنيف بعد استخدامه — 2026-11-22

- [x] يمكن تعديل اسم التصنيف بعد استخدامه في حركات مالية سابقة.
- [x] يظهر الاسم الجديد في السجلات والتقارير التاريخية أيضًا؛ لا نحتفظ بنسخة من الاسم القديم لمجرد تغيير الاسم.
- [x] يظل التصنيف هو نفس الكيان والمعرّف؛ تغيير الاسم لا ينشئ تصنيفًا جديدًا ولا يغيّر ارتباط الحركات السابقة به.
- [x] لا يتغير الأثر المالي أو نوع الحركة أو التصنيف الأب بسبب تعديل الاسم.

## اعتماد منع تكرار أسماء التصنيفات داخل نفس المستوى — 2026-11-22

- [x] يجب أن يكون اسم التصنيف فريدًا داخل نطاقه: لا يتكرر اسم تصنيف رئيسي بين التصنيفات الرئيسية لنوع الحركة نفسه، ولا يتكرر اسم تصنيف فرعي تحت التصنيف الرئيسي نفسه.
- [x] يمكن استخدام الاسم نفسه لتصنيفات فرعية تابعة لتصنيفات رئيسية مختلفة؛ لأن نطاق التفرد هو التصنيف الرئيسي الأب.
- [x] تظل قوائم Income وExpense مستقلة؛ ولا يمنع هذا القرار استخدام الاسم نفسه في النوعين.
- [x] تتم مقارنة الأسماء بعد توحيد المسافات والحروف وفق قواعد موحدة، لمنع التكرار الناتج عن اختلافات شكلية فقط.

## اعتماد ثبات مستوى التصنيف بعد إنشائه — 2026-11-22

- [x] مستوى التصنيف ثابت بعد إنشائه؛ لا يمكن تحويل التصنيف الرئيسي إلى فرعي أو تحويل التصنيف الفرعي إلى رئيسي.
- [x] لا يمكن تغيير التصنيف الأب للتصنيف الفرعي؛ ويظل مرتبطًا بالتصنيف الرئيسي الذي أُنشئ تحته.
- [x] إذا احتجنا بنية مختلفة، ننشئ تصنيفًا جديدًا بالمستوى والموقع المطلوبين، دون إعادة تصنيف الحركات القديمة أو تغيير ارتباطاتها.

## اعتماد منع الحذف النهائي للتصنيفات — 2026-11-22

- [x] لا يُسمح بحذف التصنيفات نهائيًا، حتى إذا لم تُستخدم في أي حركة مالية.
- [x] إيقاف استخدام التصنيف يتم بالأرشفة فقط، مع إمكانية استعادته وفق قواعد الأرشفة والاستعادة المعتمدة.
- [x] يظل سجل التصنيف ومعرّفه محفوظًا؛ ولا يؤدي الأرشفة إلى حذف أو تغيير أي بيانات تاريخية.

## اعتماد اشتراط نشاط التصنيف الرئيسي لإنشاء تصنيف فرعي — 2026-11-22

- [x] لا يمكن إنشاء تصنيف فرعي جديد تحت تصنيف رئيسي مؤرشف.
- [x] يجب أن يكون التصنيف الرئيسي نشطًا وقت إنشاء التصنيف الفرعي.
- [x] إذا أُرشف التصنيف الرئيسي، تُطبق عليه قاعدة أرشفة جميع فروعه التابعة، ولا يمكن إضافة فروع جديدة إليه حتى استعادته.

## اعتماد منع أرشفة التصنيف المستخدم ومنع أرشفة رئيسيه عند وجود فرع مستخدم — 2026-11-22

- [x] لا يمكن أرشفة تصنيف فرعي سبق استخدامه في أي حركة مالية.
- [x] لا يمكن أرشفة تصنيف رئيسي إذا كان أي تصنيف فرعي تابع له قد استُخدم في حركة مالية.
- [x] إذا كان التصنيف الرئيسي نفسه مستخدمًا أو كان أحد فروعه مستخدمًا، تُرفض أرشفته بالكامل؛ ولا تُجرى أرشفة جزئية للفروع.
- [x] تظل الحركات التاريخية مرتبطة بتصنيفاتها دون تغيير، وتظل التصنيفات المستخدمة نشطة وفق هذه القاعدة.
- [x] لا يتعارض ذلك مع أرشفة تصنيف رئيسي وفروعه تلقائيًا عندما يكون الرئيسي وجميع فروعه مؤهلين للأرشفة.

## اعتماد اشتراط نشاط التصنيف الرئيسي لاستعادة التصنيف الفرعي — 2026-11-22

- [x] لا يمكن استعادة تصنيف فرعي بمفرده إذا كان التصنيف الرئيسي الأب مؤرشفًا.
- [x] يجب استعادة التصنيف الرئيسي أولًا؛ وبعدها يمكن استعادة التصنيف الفرعي بصورة مستقلة إذا كان مؤرشفًا.
- [x] عند استعادة التصنيف الرئيسي وفق قاعدة الاستعادة المعتمدة، تُستعاد معه تلقائيًا الفروع التي أُرشفت معه ضمن العملية الأصلية.
- [x] لا تؤدي الاستعادة إلى تغيير ارتباطات الحركات التاريخية أو بياناتها.

## اعتماد إتاحة ترتيب التصنيفات المؤرشفة — 2026-11-22

- [x] يمكن تغيير ترتيب التصنيفات النشطة والمؤرشفة، سواء الرئيسية أو الفرعية، وفق نطاق الترتيب المعتمد.
- [x] تغيير الترتيب يؤثر على طريقة العرض والتنظيم فقط، ولا يغيّر التصنيف المرتبط بأي حركة مالية أو أثرها أو ترتيبها الزمني في السجل.
- [x] تظل قواعد الترتيب مستقلة بين Income وExpense، وبين التصنيفات الرئيسية والفروع التابعة لكل تصنيف رئيسي.

## الوصف الاختياري للتصنيفات — 2026-11-22

- [x] لكل تصنيف دخل أو مصروف حقل وصف اختياري بجانب الاسم.
- [x] الوصف للتوضيح والتنظيم فقط، ولا يُستخدم بدل اسم التصنيف ولا يغيّر تصنيف الحركة أو أثرها المالي.
- [x] يمكن تعديل الوصف لاحقًا، ويظهر الوصف الحالي عند عرض التصنيف؛ ولا يؤثر تغييره على الحركات التاريخية.

## اعتماد تعديل بيانات التصنيف بعد أرشفته — 2026-11-22

- [x] يمكن تعديل اسم التصنيف ووصفه سواء كان نشطًا أو مؤرشفًا.
- [x] يظل التعديل متاحًا للتصنيفات الرئيسية والفرعية، مع الالتزام بقواعد تفرد الأسماء ونطاقها المعتمدة.
- [x] تعديل الاسم أو الوصف لا يؤدي إلى استعادة التصنيف ولا يجعله متاحًا للحركات الجديدة؛ تظل حالة الأرشفة كما هي.
- [x] يظهر الاسم والوصف الحاليان عند عرض التصنيف المؤرشف وفي السجلات والتقارير، دون تغيير ارتباط الحركات التاريخية أو أثرها المالي.

## اعتماد إظهار وصف التصنيف أثناء تسجيل الحركات — 2026-11-22

- [x] عند اختيار تصنيف Income أو Expense، يظهر اسم التصنيف ووصفه الاختياري معًا لتسهيل التمييز والاختيار.
- [x] إذا لم يكن للتصنيف وصف، يظهر الاسم وحده دون مساحة وصف فارغة أو نص بديل.
- [x] يظل الاسم هو القيمة الأساسية المعتمدة للتصنيف؛ الوصف للشرح فقط ولا يغيّر الارتباط أو الأثر المالي.

## اعتماد اللون الاختياري للتصنيفات — 2026-11-22

- [x] يمكن تحديد لون اختياري لكل تصنيف دخل أو مصروف لتمييزه بصريًا.
- [x] اللون للتنظيم والعرض فقط، ولا يغيّر نوع الحركة أو التصنيف أو الأرصدة أو أي أثر مالي.
- [x] إذا لم يُحدد لون للتصنيف، يستخدم النظام لونًا تلقائيًا افتراضيًا.
- [ ] تحديد ما إذا كان لون التصنيف الرئيسي يؤثر على ألوان التصنيفات الفرعية، أو يكون لكل تصنيف لونه المستقل.

## اعتماد وراثة التصنيف الفرعي للون التصنيف الرئيسي — 2026-11-22

- [x] يرث التصنيف الفرعي لون التصنيف الرئيسي تلقائيًا كقيمة افتراضية.
- [x] يمكن تغيير لون التصنيف الفرعي بشكل مستقل عن لون التصنيف الرئيسي.
- [x] تغيير لون التصنيف الرئيسي لا يفرض تغييرًا على لون فرعي سبق تخصيص لونه بشكل مستقل؛ تظل قيمة الفرعي المستقلة محفوظة.
- [x] اللون للعرض والتنظيم فقط، ولا يؤثر على السجلات أو التصنيف أو الأثر المالي.

## اعتماد السماح بعدة تصنيفات فرعية دون حد ثابت — 2026-11-22

- [x] يمكن أن يحتوي التصنيف الرئيسي على عدة تصنيفات فرعية، دون وضع حد أقصى ثابت لعددها في قواعد العمل.
- [x] يظل الهيكل محدودًا بمستويين فقط: تصنيف رئيسي وتصنيفات فرعية مباشرة؛ لا يسمح بتداخل مستوى ثالث.
- [x] تظل قواعد ثبات التصنيف الأب والمستوى، والتفرد داخل نطاق الأب، والأرشفة والاستعادة والترتيب اليدوي سارية على جميع الفروع.

## اعتماد السماح بالتصنيف الرئيسي دون تصنيفات فرعية — 2026-11-22

- [x] يمكن إنشاء تصنيف رئيسي مستقل دون إضافة أي تصنيفات فرعية إليه.
- [x] إضافة التصنيفات الفرعية اختيارية ويمكن أن تتم لاحقًا عند الحاجة.
- [x] يمكن استخدام التصنيف الرئيسي مباشرة في تسجيل Income أو Expense حتى لو لم يكن له فروع.

## اعتماد نطاق تفرد أسماء التصنيفات الرئيسية والفرعية — 2026-11-22

- [x] يمكن أن يحمل التصنيف الفرعي الاسم نفسه لتصنيف رئيسي آخر، حتى داخل قائمة نوع الحركة نفسه.
- [x] يظل اسم التصنيف الرئيسي فريدًا بين التصنيفات الرئيسية التابعة لنوع الحركة نفسه.
- [x] يظل اسم التصنيف الفرعي فريدًا فقط بين الفروع التابعة للتصنيف الرئيسي نفسه.
- [x] لا يمنع هذا التكرار استخدام الاسم نفسه تحت أب مختلف؛ لأن نطاق التفرد للفرعي هو التصنيف الأب.
- [x] تظل قوائم Income وExpense مستقلة، وتُطبق قواعد توحيد المسافات والحروف قبل التحقق من التفرد.

## اعتماد تفرد أسماء التصنيفات داخل قائمة نوع الحركة بالكامل — 2026-11-22

- [x] يجب أن يكون اسم التصنيف فريدًا داخل قائمة نوع الحركة بالكامل، سواء كان رئيسيًا أو فرعيًا.
- [x] لا يجوز إنشاء تصنيف فرعي باسم يطابق اسم أي تصنيف رئيسي أو فرعي آخر في قائمة Income نفسها أو قائمة Expense نفسها، حتى لو كان تابعًا لتصنيف رئيسي مختلف.
- [x] تظل قائمتا Income وExpense مستقلتين؛ لذلك يمكن استخدام الاسم نفسه مرة في قائمة Income ومرة في قائمة Expense.
- [x] تتم مقارنة الأسماء بعد توحيد المسافات والحروف وفق قواعد موحدة لتجنب التكرار الناتج عن اختلافات شكلية.
- [x] يحل هذا القرار محل القاعدة السابقة التي كانت تسمح بتكرار اسم التصنيف الفرعي تحت تصنيفات رئيسية مختلفة.

## اعتماد إمكانية تغيير نوع التصنيف غير المستخدم — 2026-11-22

- [x] يمكن تغيير نوع التصنيف بين Income وExpense إذا لم يكن مستخدمًا في أي حركة مالية.
- [x] لا يمكن تغيير نوع تصنيف سبق ربطه بحركة مالية، حتى لو لم يعد نشطًا أو تم عكس الحركة لاحقًا؛ يظل نوعه ثابتًا لحماية التاريخ.
- [ ] استكمال قاعدة تغيير نوع التصنيف الرئيسي الذي يحتوي على تصنيفات فرعية: يجب تحديد أهلية التغيير بحسب استخدام الفروع والحفاظ على استقلال شجرتي Income وExpense قبل التنفيذ.

## تغيير نوع شجرة التصنيفات — 2026-11-22

- [x] يمكن تغيير نوع التصنيف الرئيسي الذي يحتوي على تصنيفات فرعية بين Income وExpense إذا لم يُستخدم الرئيسي أو أي فرع تابع له في أي حركة مالية.
- [x] تغيير النوع يتم على الشجرة كاملة كعملية واحدة؛ يتغير نوع الرئيسي وجميع فروعه معًا، ولا يسمح بتغيير نوع جزء من الشجرة.
- [x] إذا كان الرئيسي أو أي فرع تابع له قد استُخدم في حركة مالية، يُرفض تغيير نوع الشجرة بالكامل.
- [x] قبل التغيير، يتحقق النظام من عدم وجود تعارض في أسماء أي تصنيف من الشجرة مع أسماء التصنيفات الموجودة بالفعل في قائمة النوع المستهدف، وفق قاعدة تفرد الأسماء المعتمدة.
- [x] يظل تغيير النوع محصورًا في الشجرة غير المستخدمة، ولا يغير أو ينقل أي حركة مالية تاريخية.

## عدم دعم دمج التصنيفات — 2026-11-22

- [x] لا يدعم النظام دمج تصنيفين في تصنيف واحد.
- [x] عند الرغبة في توحيد المعنى، يمكن إعادة تسمية التصنيف المراد الاحتفاظ به.
- [x] يمكن أرشفة التصنيف الآخر فقط إذا استوفى قواعد الأرشفة المعتمدة، ومنها ألا يكون مستخدمًا في أي حركة مالية.
- [x] إذا كان التصنيف الآخر مستخدمًا، فلا يُدمج ولا يُؤرشف؛ يظل محفوظًا وفق قواعد التصنيفات الحالية، وتبقى حركاته مرتبطة به دون نقل أو تغيير.
- [x] لا يؤدي تغيير الاسم أو الأرشفة إلى نقل الحركات التاريخية أو تعديلها.

## اعتماد نسخ شجرة التصنيفات — 2026-11-22

- [x] يمكن نسخ تصنيف رئيسي مع جميع التصنيفات الفرعية التابعة له لإنشاء شجرة جديدة.
- [x] النسخ ينشئ تصنيفات جديدة مستقلة بمعرّفات جديدة؛ ولا يربط الشجرة الجديدة بالقديمة أو يغيّر بياناتها.
- [x] يمكن تعديل أسماء التصنيف الرئيسي والفروع قبل حفظ النسخة.
- [x] تخضع الشجرة المنسوخة لقواعد التصنيفات المعتادة، ومنها تفرد الأسماء داخل قائمة نوع الحركة بالكامل، ومستويان فقط، وثبات الأب والمستوى بعد الإنشاء.
- [x] لا تُنسخ أي حركات مالية أو ارتباطات تاريخية أو أرصدة أو بيانات استخدام من الشجرة الأصلية.
- [x] يجب التحقق من عدم تعارض أسماء الشجرة الجديدة مع الأسماء الموجودة في قائمة نوع الحركة المستهدفة قبل الحفظ.

## اعتماد نسخ التصنيفات النشطة فقط — 2026-11-22

- [x] عند نسخ شجرة تصنيفات، تُنسخ التصنيفات النشطة فقط من الشجرة الأصلية.
- [x] لا تُنسخ التصنيفات الفرعية المؤرشفة، ولا تظهر ضمن الشجرة الجديدة.
- [x] تكون جميع التصنيفات المنسوخة نشطة في الشجرة الجديدة.
- [x] لا تتغير حالة التصنيفات الأصلية أو بياناتها أو ارتباطاتها التاريخية نتيجة النسخ.

## اعتماد قصر نسخ التصنيفات على الشجرة كاملة — 2026-11-22

- [x] لا يمكن نسخ تصنيف فرعي بمفرده إلى تصنيف رئيسي آخر.
- [x] النسخ متاح للشجرة كاملة فقط: التصنيف الرئيسي مع جميع فروعه النشطة.
- [x] لا يغيّر هذا القيد قواعد إنشاء التصنيفات أو إضافة الفروع يدويًا؛ إنه يحدد نطاق وظيفة النسخ فقط.

## اعتماد قصر نسخ شجرة التصنيفات على نفس نوع الحركة — 2026-11-22

- [x] يمكن نسخ شجرة Income إلى قائمة Income فقط، وشجرة Expense إلى قائمة Expense فقط.
- [x] لا يمكن نسخ شجرة تصنيفات من Income إلى Expense أو العكس.
- [x] يظل تغيير نوع الشجرة غير المستخدمة ميزة مستقلة وفق قواعد تغيير النوع المعتمدة، ولا يُعد ذلك نسخًا بين القائمتين.

## اعتماد تصدير واستيراد شجرات التصنيفات — 2026-11-22

- [x] يدعم MixWallet تصدير شجرة التصنيفات واستيرادها من ملف، إلى جانب إمكانية نسخ الشجرة داخل التطبيق.
- [x] الاستيراد ينشئ تصنيفات جديدة مستقلة، ولا يعيد استخدام معرّفات التصنيفات الأصلية أو يغيّرها.
- [x] يجب التحقق عند الاستيراد من بنية الشجرة وقواعد العمل المعتمدة، خصوصًا حد المستويين وتفرد الأسماء داخل قائمة نوع الحركة.
- [x] لا يتضمن ملف التصنيفات أو عملية استيراده أي حركات مالية أو أرصدة أو ارتباطات تاريخية.
- [ ] تحديد صيغة الملف، ونطاق التصنيفات المصدّرة (النشطة والمؤرشفة)، وقواعد اختيار نوع الحركة المستهدف وحالات التعارض أثناء الاستيراد.

## اعتماد تصدير التصنيفات النشطة فقط — 2026-11-22

- [x] عند تصدير شجرة تصنيفات، يتم تضمين التصنيفات النشطة فقط.
- [x] لا يتم تضمين التصنيفات المؤرشفة في ملف التصدير.
- [x] يظل هذا النطاق متسقًا مع قاعدة نسخ الشجرة داخل التطبيق، التي تنسخ التصنيفات النشطة فقط.
- [x] لا يؤثر التصدير على حالة التصنيفات الأصلية أو بياناتها أو ارتباطاتها التاريخية.

## اعتماد تخطي التصنيفات المتعارضة أثناء الاستيراد — 2026-11-22

- [x] عند استيراد ملف تصنيفات، يتم استيراد التصنيفات غير المتعارضة فقط، وتُتجاوز التصنيفات التي تتعارض أسماؤها مع تصنيفات موجودة بالفعل في قائمة نوع الحركة المستهدفة.
- [x] يُطبق فحص التعارض وفق قاعدة تفرد الأسماء داخل قائمة نوع الحركة بالكامل، بعد توحيد المسافات والحروف وفق القواعد المعتمدة.
- [x] لا يؤدي وجود تصنيف متعارض إلى رفض استيراد بقية التصنيفات غير المتعارضة.
- [x] يعرض النظام ملخصًا بنتيجة الاستيراد، يتضمن ما تم استيراده وما تم تجاوزه وأسباب التجاوز.
- [ ] تحديد طريقة التعامل مع الفروع التي لا يمكن استيرادها بسبب تعارض اسمها، وما إذا كانت الفروع التابعة لتصنيف رئيسي متجاوز تُتجاوز معه أم تُستورد بصورة مستقلة.

## اعتماد تجاوز شجرة التصنيف عند تعارض اسم الرئيسي أثناء الاستيراد — 2026-11-22

- [x] إذا تعارض اسم التصنيف الرئيسي المستورد مع اسم موجود في قائمة نوع الحركة المستهدفة، يتم تجاوز التصنيف الرئيسي وجميع فروعه التابعة.
- [x] لا تُستورد الفروع التابعة بصورة مستقلة، ولا ينشئ النظام تصنيفًا رئيسيًا بديلًا تلقائيًا.
- [x] يظهر في ملخص الاستيراد أن الشجرة كاملة تم تجاوزها بسبب تعارض اسم التصنيف الرئيسي.
- [x] تظل بقية الأشجار المستقلة غير المتعارضة في الملف قابلة للاستيراد بصورة طبيعية.

## اعتماد معاينة الاستيراد قبل التأكيد — 2026-11-22

- [x] قبل تنفيذ استيراد التصنيفات، يعرض النظام معاينة توضح الأشجار والتصنيفات التي ستُضاف، والأشجار أو التصنيفات التي سيتم تجاوزها مع أسباب التجاوز.
- [x] لا تُحفظ أي تصنيفات مستوردة قبل تأكيد المستخدم للمعاينة.
- [x] بعد التأكيد، ينفذ النظام الاستيراد وفق نتيجة المعاينة وقواعد التحقق المعتمدة، ثم يعرض ملخص النتيجة.
- [x] إذا تغيرت البيانات أو ظهرت تعارضات جديدة بين المعاينة والتأكيد، يعيد النظام التحقق ويعرض النتيجة المحدثة قبل الحفظ بدل تنفيذ استيراد غير مطابق للمعاينة.

## اعتماد صيغة Excel لاستيراد وتصدير التصنيفات — 2026-11-22

- [x] صيغة استيراد وتصدير التصنيفات المعتمدة في البداية هي Excel بامتداد `.xlsx` فقط.
- [x] لا ندعم JSON أو صيغًا أخرى في الإصدار الأول.
- [x] يظل الاستيراد خاضعًا لمعاينة ما سيُضاف وما سيتم تجاوزه، ثم تأكيد المستخدم قبل الحفظ.

## اعتماد ملف Excel موحد لتصدير التصنيفات — 2026-11-22

- [x] يتم تصدير تصنيفات Income وExpense في ملف Excel واحد بامتداد `.xlsx`.
- [x] يحتوي الملف على ورقتي عمل منفصلتين: ورقة `Income` وورقة `Expense`.
- [x] تظل قواعد تصدير التصنيفات النشطة فقط سارية على كلتا الورقتين.
- [x] لا يغيّر التصدير بيانات التصنيفات الأصلية أو حالتها أو ارتباطاتها التاريخية.

## اعتماد أعمدة ملف Excel لتصدير التصنيفات — 2026-11-22

- [x] يتضمن ملف Excel بيانات التصنيفات اللازمة لإعادة بناء الشجرة والمحافظة على إعداداتها التنظيمية.
- [x] تشمل الأعمدة: اسم التصنيف، الوصف، اللون، الترتيب، مستوى التصنيف (رئيسي أو فرعي)، واسم التصنيف الأب للتصنيف الفرعي.
- [x] يظل حقل التصنيف الأب فارغًا للتصنيفات الرئيسية.
- [x] تُستخدم بيانات المستوى والتصنيف الأب لإعادة بناء الهيكل ذي المستويين عند الاستيراد، مع تطبيق قواعد التحقق والتعارض المعتمدة.
- [x] لا يتضمن الملف أي معرّفات داخلية أو حركات مالية أو أرصدة أو ارتباطات تاريخية.

## اعتماد إنشاء التصنيف الرئيسي الناقص أثناء استيراد Excel — 2026-11-22

- [x] إذا احتوى ملف Excel على تصنيف فرعي يشير إلى تصنيف رئيسي غير موجود ضمن بيانات الملف، ينشئ النظام التصنيف الرئيسي الناقص تلقائيًا ثم يستورد التصنيف الفرعي تحته.
- [x] يُنشأ التصنيف الرئيسي الناقص بالاسم المحدد في مرجع التصنيف الأب داخل الملف، وتُطبق عليه قواعد التحقق وتفرد الأسماء المعتادة.
- [x] إذا كان اسم التصنيف الرئيسي المطلوب موجودًا بالفعل في قائمة نوع الحركة المستهدفة، يُستخدم التصنيف الرئيسي الموجود كأب للفرع المستورد بدل إنشاء تصنيف رئيسي مكرر.
- [x] إذا تعذر استخدام الاسم بسبب تعارض أو مخالفة أخرى لقواعد العمل، يُتجاوز التصنيف الفرعي مع توضيح السبب في نتيجة المعاينة والاستيراد.
- [x] تظل معاينة الاستيراد قبل التأكيد ملزمة، ويجب أن تعرض التصنيفات الرئيسية التي سيُنشئها النظام تلقائيًا.

## اعتماد دمج التصنيفات الرئيسية المكررة داخل ملف الاستيراد — 2026-11-22

- [x] إذا تكرر التصنيف الرئيسي بالاسم نفسه داخل ملف Excel، بعد تطبيق قواعد توحيد المسافات والحروف، يُعامل كتصنيف رئيسي واحد عند الاستيراد.
- [x] تُجمع الفروع التابعة لصفوف التصنيف الرئيسي المكرر تحت التصنيف الرئيسي الواحد، مع تطبيق قواعد تفرد الأسماء والتحقق من بنية الشجرة.
- [x] لا ينشئ النظام تصنيفات رئيسية مكررة بسبب تكرار الصفوف داخل الملف.
- [x] تعرض معاينة الاستيراد النتيجة بعد تجميع التصنيفات الرئيسية المكررة، وتوضح أي فروع تم تجاوزها بسبب تعارض أو مخالفة لقواعد العمل.

## اعتماد دمج التصنيفات الفرعية المكررة داخل ملف الاستيراد — 2026-11-22

- [x] إذا تكرر اسم التصنيف الفرعي تحت التصنيف الرئيسي نفسه داخل ملف Excel، بعد تطبيق قواعد توحيد المسافات والحروف، يُعامل كتصنيف فرعي واحد عند الاستيراد.
- [x] لا ينشئ النظام فروعًا مكررة تحت الأب نفسه بسبب تكرار الصفوف داخل الملف.
- [x] إذا كانت بيانات الصفوف المكررة مختلفة في الوصف أو اللون أو الترتيب، تعرض المعاينة وجود اختلاف وتحدد قيمة واحدة معتمدة وفق قاعدة أولوية ثابتة يحددها التنفيذ؛ ولا يُحسم الاختيار بصمت.
- [x] إذا تكرر الاسم تحت تصنيفين رئيسيين مختلفين، يُطبق فحص التفرد على مستوى قائمة نوع الحركة بالكامل؛ لذلك لا يُسمح باستيراد فرعين بالاسم نفسه تحت أبوين مختلفين.
- [x] تعرض معاينة الاستيراد النتيجة بعد إزالة التكرارات، وتوضح أي تعارضات أو اختلافات في البيانات قبل التأكيد.

## حسم أولوية بيانات التصنيفات المكررة في ملف الاستيراد — 2026-11-22

- [x] عند تكرار التصنيف نفسه داخل ملف Excel مع اختلاف الوصف أو اللون أو الترتيب، تكون بيانات أول ظهور للتصنيف في الملف هي المعتمدة.
- [x] تُتجاهل قيم الحقول المختلفة في مرات الظهور اللاحقة لهذا التصنيف، ولا يُطلب من المستخدم الاختيار بينها.
- [x] يمكن أن تعرض المعاينة وجود صفوف مكررة تم دمجها، لكن لا تُعد اختلافات الصفوف اللاحقة سببًا لإيقاف الاستيراد أو طلب اختيار يدوي.
- [x] تسري القاعدة على التصنيف الرئيسي المكرر والتصنيف الفرعي المكرر، مع بقاء قواعد تفرد الأسماء والتحقق من بنية الشجرة سارية.

## اعتماد تجاوز التصنيف الفرعي دون اسم تصنيف أب في ملف الاستيراد — 2026-11-22

- [x] إذا كان صف التصنيف الفرعي في ملف Excel لا يحتوي على اسم التصنيف الرئيسي الأب، يتم تجاوز هذا التصنيف الفرعي.
- [x] لا ينشئ النظام تصنيفًا رئيسيًا تلقائيًا إذا كان اسم الأب نفسه غير موجود أو فارغًا في بيانات الصف؛ فالإنشاء التلقائي المعتمد يخص حالة وجود اسم أب واضح مع غياب صفه من الملف فقط.
- [x] تعرض معاينة الاستيراد سبب التجاوز بوضوح، وهو أن اسم التصنيف الرئيسي الأب مفقود.
- [x] لا يمنع هذا التجاوز استيراد بقية التصنيفات والأشجار السليمة في الملف.

## اعتماد تجاوز صف التصنيف ذي الاسم الفارغ في ملف الاستيراد — 2026-11-22

- [x] إذا كان اسم التصنيف فارغًا، سواء كان تصنيفًا رئيسيًا أو فرعيًا، يتم تجاوز الصف ولا يُنشأ أي تصنيف منه.
- [x] تعرض معاينة الاستيراد سبب التجاوز بوضوح، وهو أن اسم التصنيف مطلوب.
- [x] لا يؤدي وجود صفوف بأسماء فارغة إلى رفض الملف بالكامل؛ تستمر معالجة واستيراد بقية التصنيفات السليمة وفق قواعد الاستيراد المعتادة.

## اعتماد اختيارية وصف التصنيف في ملف الاستيراد — 2026-11-22

- [x] وصف التصنيف حقل اختياري عند استيراد التصنيفات من ملف Excel.
- [x] إذا كان الوصف فارغًا، يُستورد التصنيف بصورة طبيعية دون وصف؛ لا يُتجاوز الصف ولا يُرفض الملف بسبب غياب الوصف.

## اعتماد اللون الافتراضي عند خلو حقل اللون في ملف الاستيراد — 2026-11-22

- [x] حقل لون التصنيف اختياري عند الاستيراد من ملف Excel.
- [x] إذا كان اللون فارغًا، يُستورد التصنيف ويستخدم لون النظام الافتراضي.
- [x] إذا كان التصنيف فرعيًا ولم يُحدد له لون، يرث لون التصنيف الرئيسي افتراضيًا وفق قواعد ألوان التصنيفات.
- [x] لا يُتجاوز التصنيف ولا يُرفض الملف بسبب غياب اللون.

## اعتماد اللون الافتراضي عند عدم صلاحية اللون في ملف استيراد التصنيفات — 2026-11-22

- [x] إذا كانت قيمة اللون في ملف Excel غير صالحة أو لا تطابق الصيغة المعتمدة، لا يُتجاوز التصنيف بسببها.
- [x] يُستورد التصنيف باستخدام لون النظام الافتراضي؛ وإذا كان التصنيف فرعيًا ولم يُحدد له لون صالح، يرث لون التصنيف الرئيسي افتراضيًا وفق قواعد ألوان التصنيفات.
- [x] تعرض معاينة الاستيراد تنبيهًا يوضح أن اللون الوارد غير صالح وأنه سيتم استخدام اللون الافتراضي.
- [x] يستمر استيراد بقية التصنيفات السليمة، ولا يُرفض الملف بالكامل بسبب قيمة لون غير صالحة.

## اعتماد الترتيب التلقائي عند غياب أو عدم صلاحية ترتيب التصنيف في ملف الاستيراد — 2026-11-22

- [x] حقل ترتيب التصنيف في ملف Excel اختياري عند الاستيراد.
- [x] إذا كانت قيمة الترتيب فارغة أو غير صالحة، يُستورد التصنيف ويُحدد النظام ترتيبه تلقائيًا بعد آخر تصنيف موجود في موضعه المناسب.
- [x] بالنسبة للتصنيف الرئيسي، يكون الترتيب التلقائي بعد آخر تصنيف رئيسي في القائمة؛ وبالنسبة للتصنيف الفرعي، يكون بعد آخر فرع داخل التصنيف الأب.
- [x] تعرض معاينة الاستيراد تنبيهًا يوضح أن الترتيب سيُحدد تلقائيًا بسبب غياب القيمة أو عدم صلاحيتها.
- [x] لا يُتجاوز التصنيف ولا يُرفض الملف بسبب قيمة ترتيب فارغة أو غير صالحة.

## اعتماد تجاهل ترتيب Excel للفروع تحت تصنيف أب يُنشأ تلقائيًا — 2026-11-22

- [x] إذا كان التصنيف الأب غير موجود في القائمة المستهدفة وسيُنشأ تلقائيًا بسبب استيراد فرع يشير إليه، لا يُعتمد ترتيب الفرع الوارد في ملف Excel.
- [x] يُضاف الفرع بعد آخر فرع موجود تحت الأب عند تنفيذ الاستيراد؛ وإذا كان الأب جديدًا ولا توجد تحته فروع بعد، تُضاف الفروع المستوردة تباعًا حسب ترتيب ظهورها في الملف.
- [x] لا يؤثر تجاهل ترتيب Excel على استيراد التصنيف، وتوضح المعاينة أن ترتيب الفروع سيُحدد تلقائيًا.

## اعتماد السماح بتكرار قيمة الترتيب في ملف استيراد التصنيفات — 2026-11-22

- [x] يُسمح بتكرار قيمة الترتيب في ملف Excel بين التصنيفات الرئيسية، وكذلك بين التصنيفات الفرعية التابعة للأب نفسه.
- [x] عند تساوي قيمة الترتيب لتصنيفات مستوردة ضمن القائمة نفسها أو تحت الأب نفسه، يُحافظ النظام على ترتيب ظهورها في ملف Excel.
- [x] لا يُتجاوز أي تصنيف ولا يُرفض الملف بسبب تكرار قيمة الترتيب وحدها.

## اعتماد تجاوز صف التصنيف ذي المستوى غير الصحيح في ملف الاستيراد — 2026-11-22

- [x] يجب أن تكون قيمة مستوى التصنيف في ملف Excel إحدى القيمتين المعتمدتين فقط: رئيسي أو فرعي.
- [x] إذا كانت قيمة المستوى غير معروفة أو غير صحيحة، يتم تجاوز الصف ولا يُنشأ منه أي تصنيف.
- [x] تعرض معاينة الاستيراد سبب التجاوز بوضوح، وهو أن مستوى التصنيف غير صحيح أو غير مدعوم.
- [x] لا يؤدي وجود صفوف ذات مستوى غير صحيح إلى رفض الملف بالكامل؛ تستمر معالجة واستيراد بقية التصنيفات السليمة وفق القواعد المعتمدة.

## اعتماد تجاوز صف التصنيف ذي نوع الحركة غير الصحيح في ملف الاستيراد — 2026-11-22

- [x] يجب أن يتوافق نوع التصنيف مع ورقة العمل التي يوجد بها في ملف Excel: تصنيفات Income في ورقة Income وتصنيفات Expense في ورقة Expense.
- [x] إذا كانت بيانات الصف تشير إلى نوع حركة غير متوافق مع الورقة أو مع نوع الحركة المستهدف، يتم تجاوز الصف ولا يُنشأ منه أي تصنيف.
- [x] تعرض معاينة الاستيراد سبب التجاوز بوضوح، وتستمر معالجة بقية الصفوف والأشجار السليمة دون رفض الملف بالكامل.

## اعتماد إظهار الصفوف الفارغة ضمن نتائج معاينة الاستيراد — 2026-11-22

- [x] تُعرض الصفوف الفارغة تمامًا في معاينة الاستيراد ضمن الصفوف المتجاوزة.
- [x] يوضح سبب التجاوز أن الصف فارغ ولا يحتوي على بيانات تصنيف.
- [x] لا ينشأ عن الصف الفارغ أي تصنيف، ولا يؤثر وجوده على استيراد بقية الصفوف السليمة.

## اعتماد تجاهل الأعمدة الإضافية في ملف استيراد التصنيفات — 2026-11-22

- [x] يتجاهل الاستيراد أي أعمدة إضافية غير معتمدة في ملف Excel، ولا يستخدم بياناتها في إنشاء التصنيفات أو تعديلها.
- [x] لا يؤدي وجود أعمدة إضافية إلى رفض الملف أو تجاوز الصفوف بسببها؛ تستمر المعالجة اعتمادًا على الأعمدة المعتمدة فقط.

## اعتماد الالتزام الحرفي بأسماء الأعمدة في ملف استيراد التصنيفات — 2026-11-22

- [x] يجب أن تطابق أسماء الأعمدة الأساسية في ملف Excel أسماء الأعمدة المعتمدة حرفيًا.
- [x] لا تُقبل أسماء بديلة أو مرادفات للأعمدة، ولا يحاول النظام مطابقة أسماء مختلفة تلقائيًا.
- [x] إذا كان اسم أي عمود أساسي مختلفًا عن الاسم المعتمد، يُرفض الملف بالكامل قبل الاستيراد، مع توضيح اسم العمود المتوقع واسم العمود الموجود.
- [x] تظل الأعمدة الإضافية غير المعتمدة مسموحًا بها ويتم تجاهلها وفق القاعدة المعتمدة.

## اعتماد رفض ملف Excel التالف أو غير القابل للقراءة — 2026-11-22

- [x] إذا كان ملف Excel تالفًا أو غير قابل للقراءة أو التحليل، يُرفض الملف بالكامل.
- [x] تظهر رسالة واضحة تفيد بأن الملف تالف أو غير قابل للقراءة، دون محاولة إصلاحه تلقائيًا.
- [x] لا يتم إنشاء أو تعديل أي تصنيفات عند فشل قراءة الملف.

## اعتماد استيراد ورقة واحدة من ملف تصنيفات Excel — 2026-11-22

- [x] يُسمح باستيراد ملف Excel يحتوي على ورقة عمل واحدة فقط من الورقتين المعتمدتين: `Income` أو `Expense`.
- [x] يستورد النظام التصنيفات من الورقة الموجودة فقط، ولا يشترط وجود الورقة الأخرى.
- [x] إذا كانت الورقة الموجودة غير إحدى الورقتين المعتمدتين، أو لم يحتوِ الملف على أي ورقة تصنيفات معتمدة، يُرفض الملف مع توضيح السبب.
- [x] تظل قواعد التحقق من أسماء الأعمدة وبنية التصنيفات ومعاينة الاستيراد وتأكيد المستخدم سارية على الورقة الموجودة.

## اعتماد رفض ملف استيراد التصنيفات عند خلو ورقة العمل من التصنيفات — 2026-11-22

- [x] إذا كانت ورقة العمل المستهدفة للاستيراد موجودة لكنها لا تحتوي على أي تصنيفات أو صفوف بيانات تصنيف، يُرفض ملف الاستيراد بالكامل.
- [x] تظهر رسالة واضحة تفيد بأن ورقة العمل لا تحتوي على بيانات تصنيفات قابلة للاستيراد.
- [x] لا يتم إنشاء أو تعديل أي تصنيفات عند رفض الملف بسبب خلو ورقة العمل من البيانات.

## اعتماد السماح بالصفوف التمهيدية قبل عناوين الأعمدة في ملف الاستيراد — 2026-11-22

- [x] يُسمح بوجود صفوف تمهيدية قبل صف عناوين الأعمدة في ورقة Excel، مثل العناوين التوضيحية أو الملاحظات.
- [x] يتعرف النظام تلقائيًا على صف عناوين الأعمدة المعتمدة، بشرط تطابق أسماء الأعمدة الأساسية حرفيًا مع الأسماء المعتمدة.
- [x] لا تُعامل الصفوف التمهيدية السابقة لصف العناوين كصفوف تصنيفات ولا تظهر ضمن الصفوف المتجاوزة.
- [x] إذا تعذر العثور على صف عناوين صالح، أو كانت أسماء الأعمدة الأساسية مختلفة، يُرفض الملف مع توضيح السبب.
- [x] تظل الأعمدة الإضافية مسموحًا بها ويتم تجاهلها، وتظل قواعد التحقق من بيانات التصنيفات بعد صف العناوين سارية.

## اعتماد رفض ملف الاستيراد عند تكرار صف عناوين الأعمدة — 2026-11-22

- [x] يجب أن تحتوي ورقة العمل على صف عناوين واحد فقط يطابق أسماء الأعمدة الأساسية المعتمدة.
- [x] إذا عثر النظام على أكثر من صف عناوين مطابق داخل ورقة العمل، يُرفض استيراد الورقة بالكامل.
- [x] تعرض المعاينة أو رسالة الرفض سبب المشكلة، مع توضيح وجود أكثر من صف عناوين مطابق.
- [x] لا يتم إنشاء أو تعديل أي تصنيفات من الورقة المرفوضة.

## اعتماد إظهار الصفوف المنسقة بلا بيانات ضمن نتائج معاينة الاستيراد — 2026-11-22

- [x] تُعامل الصفوف الواقعة بعد صف عناوين الأعمدة التي تحتوي على تنسيق Excel فقط، مثل الألوان أو الحدود أو تنسيق الخلايا، دون أي بيانات تصنيف، كصفوف فارغة.
- [x] تظهر هذه الصفوف في معاينة الاستيراد ضمن الصفوف المتجاوزة، مع توضيح أنها لا تحتوي على بيانات تصنيف وأن الموجود بها تنسيق فقط.
- [x] لا ينشأ عن هذه الصفوف أي تصنيف، ولا يؤثر وجودها على استيراد بقية الصفوف السليمة.

## اعتماد التوزيع اليدوي للإيرادات دون قواعد افتراضية — 2026-11-22

- [x] لا يحتفظ MixWallet بقواعد توزيع افتراضية على مستوى Workspace أو العميل أو المشروع في الإصدار الأول.
- [x] يحدد المستخدم توزيع كل إيراد يدويًا وقت تسجيله، ويظل التوزيع اختياريًا وفق القواعد المعتمدة؛ ويمكن ترك جزء من المبلغ دون توزيع.
- [x] لا تُطبق نسب أو مبالغ تلقائية على الإيرادات بناءً على العميل أو المشروع.


## اعتماد إبقاء فروق المطابقة غير المفسرة معلّقة — 2026-11-22

- [x] إذا ظهر فرق بين الرصيد الدفتري والرصيد الفعلي أثناء المطابقة ولم يُعرف سببه بعد المراجعة، يظل الفرق معلّقًا كعنصر مراجعة دون أثر مالي.
- [x] لا يسمح بتسجيل تسوية مالية لمجرد أن الفرق غير مفسر، ولا تُغلق المطابقة على أنها متسوية ما دام الفرق قائمًا.
- [x] بعد تحديد السبب والتحقق منه، تُسجل المعاملة أو التسوية المناسبة وفق طبيعة السبب، مع الاحتفاظ بسجل المطابقة والمراجعة.
- [x] لا يُعد الفرق غير المفسر دخلًا أو مصروفًا، ولا يُغيّر أي رصيد تلقائيًا.


## اعتماد التسجيل الفوري للحركات دون موافقة مسبقة — 2026-11-22

- [x] تُعتمد الحركة المالية فور تسجيلها وحفظها، ولا تتطلب موافقة مستخدم آخر قبل أن تؤثر في الأرصدة.
- [x] يُحفظ مع كل حركة المستخدم الذي سجلها وتوقيت التسجيل، بما يتيح مراجعة المسؤولية وسجل العمليات.
- [x] لا يعني التسجيل الفوري السماح بتعديل الحركة المالية بعد ترحيلها؛ يظل تصحيحها وفق آلية العكس والحركة الصحيحة المعتمدة.


## اعتماد سجل التغييرات الإدارية المهمة — 2026-11-22

- [x] يحتفظ MixWallet بسجل تدقيق للتغييرات الإدارية المهمة، بالإضافة إلى سجل الحركات المالية.
- [x] يشمل السجل تغييرات البيانات والإعدادات المؤثرة، مثل إعادة تسمية Wallet، وأرشفة أو استعادة Owner، وتعديل بيانات Financial Source.
- [x] يسجل كل حدث المستخدم المنفذ، وتوقيت التنفيذ، والكيان المتأثر، والقيم السابقة والجديدة متى كان ذلك منطبقًا.
- [x] سجل التدقيق مخصص للمراجعة ولا يغيّر الأثر المالي للحركات أو يستبدل آلية تصحيحها.
- [x] تحديد الأحداث الإدارية التي تستحق التسجيل وآلية عرضها والاحتفاظ بها تفاصيل تنفيذية تُحسم أثناء التصميم، دون مطالبة المستخدم بتحديد كل حدث على حدة.


## اعتماد تعطيل حساب المستخدم دون حذفه نهائيًا — 2026-11-22

- [x] لا يُحذف حساب المستخدم نهائيًا عند توقفه عن استخدام MixWallet؛ يتم تعطيل الحساب ومنع تسجيل الدخول أو تنفيذ عمليات جديدة به.
- [x] تظل الحركات المالية وسجلات التدقيق المرتبطة بالمستخدم محفوظة كما هي، مع بقاء هوية منفذ كل عملية وتوقيتها.
- [x] تعطيل المستخدم لا يحذف أو يعدّل أي بيانات أو آثار مالية سابقة.
- [x] تفاصيل إعادة تفعيل الحساب وإدارة عضويته وصلاحياته تُحسم ضمن تنفيذ إدارة المستخدمين، دون تغيير مبدأ الاحتفاظ بالتاريخ.


## اعتماد إعادة تفعيل حساب المستخدم مع الاحتفاظ بصلاحياته — 2026-11-22

- [x] يمكن إعادة تفعيل حساب المستخدم الذي سبق تعطيله.
- [x] عند إعادة التفعيل، يحتفظ المستخدم ببياناته وسجلات نشاطه وصلاحياته السابقة؛ لا يحتاج المسؤول إلى إعادة إعداد صلاحياته لمجرد إعادة التفعيل.
- [x] إعادة التفعيل لا تعدّل الحركات المالية أو سجلات التدقيق السابقة.


## اعتماد صلاحية إدارة المستخدمين في تعطيل الحسابات — 2026-11-22

- [x] يمكن لأي مستخدم لديه صلاحية إدارة المستخدمين تعطيل حساب مستخدم آخر؛ لا تقتصر هذه العملية على المسؤول وحده.
- [x] يخضع تنفيذ التعطيل لصلاحية إدارة المستخدمين، ويُسجل منفذ العملية وتوقيتها في سجل التدقيق.
- [x] لا يؤدي التعطيل إلى حذف حساب المستخدم أو بياناته أو صلاحياته أو سجلاته المالية والتاريخية.


## اعتماد صلاحية إدارة المستخدمين في إعادة تفعيل الحسابات — 2026-11-22

- [x] يمكن لأي مستخدم لديه صلاحية إدارة المستخدمين إعادة تفعيل حساب مستخدم معطّل؛ لا تقتصر العملية على المسؤول وحده.
- [x] تخضع إعادة التفعيل لصلاحية إدارة المستخدمين، ويُسجل منفذ العملية وتوقيتها في سجل التدقيق.
- [x] عند إعادة التفعيل، يستعيد المستخدم صلاحياته السابقة كما هي، وفق قرار إعادة التفعيل المعتمد.


## اعتماد منع المستخدم من تعطيل حسابه بنفسه — 2026-11-22

- [x] لا يجوز للمستخدم تعطيل حسابه بنفسه، حتى لو كانت لديه صلاحية إدارة المستخدمين.
- [x] يمكنه تعطيل حساب مستخدم آخر وفق صلاحية إدارة المستخدمين.
- [x] يهدف هذا القيد إلى منع فقدان الوصول إلى الإدارة نتيجة تعطيل الحساب المستخدم حاليًا.


## اعتماد الإبقاء على مسؤول نشط واحد على الأقل — 2026-11-22

- [x] يجب أن يظل هناك مسؤول واحد نشط على الأقل داخل Workspace.
- [x] يُمنع تعطيل حساب آخر مسؤول نشط إذا كان ذلك سيؤدي إلى عدم وجود أي مسؤول نشط.
- [x] يُطبق هذا القيد عند تعطيل الحساب، بصرف النظر عن امتلاك منفذ العملية صلاحية إدارة المستخدمين.


## اعتماد صلاحية إدارة المستخدمين في تعديل الصلاحيات — 2026-11-22

- [x] يمكن لأي مستخدم لديه صلاحية إدارة المستخدمين تعديل صلاحيات المستخدمين الآخرين؛ لا تقتصر إدارة الصلاحيات على المسؤول وحده.
- [x] تُسجل تغييرات الصلاحيات في سجل التدقيق، متضمنة منفذ التغيير وتوقيته والقيم السابقة والجديدة.

## اعتماد السماح للمستخدم بإدارة صلاحيات حسابه — 2026-11-22

- [x] يُسمح للمستخدم الذي يمتلك صلاحية إدارة المستخدمين بتعديل صلاحيات حسابه هو أيضًا، وفق الصلاحيات الممنوحة له.
- [x] يخضع تعديل صلاحيات النفس لنفس قواعد التحقق والتسجيل في سجل التدقيق المطبقة على تعديل صلاحيات المستخدمين الآخرين.
- [x] يُسجل منفذ التغيير وتوقيته والقيم السابقة والجديدة؛ ولا يُستثنى التغيير لمجرد أن الحساب المستهدف هو حساب منفذ العملية.
- [x] تظل القيود العامة لحماية Workspace سارية، بما فيها ضمان بقاء مسؤول نشط واحد على الأقل.

## اعتماد السماح بسحب المستخدم صلاحية إدارة المستخدمين من نفسه — 2026-11-22

- [x] يُسمح للمستخدم الذي لديه صلاحية إدارة المستخدمين بسحب هذه الصلاحية من حسابه بنفسه.
- [x] لا يُشترط أن ينفذ مستخدم آخر التغيير؛ ويخضع سحب الصلاحية لقواعد تعديل الصلاحيات المعتادة مع تسجيل المنفذ والتوقيت والقيم السابقة والجديدة.
- [x] يظل شرط وجود مسؤول نشط واحد على الأقل ساريًا؛ ويُمنع التغيير إذا كان سيؤدي إلى عدم وجود أي مسؤول نشط.
- [x] بعد سحب الصلاحية، لا يستطيع المستخدم تنفيذ إجراءات إدارة المستخدمين إلا إذا كانت لديه صلاحية أخرى تخوله ذلك.
