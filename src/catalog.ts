export const levels = [
  'Not Assessed|لم يُقيّم',
  'Initial|أولي',
  'Developing|قيد التطوير',
  'Defined|محدد',
  'Managed|مدار',
  'Optimized|محسن',
]
export const anchors = [
  'Insufficient information|المعلومات غير كافية',
  'Only when a problem arises|عند ظهور مشكلة فقط',
  'Some teams do this, with uneven results|تطبّقه بعض الفرق بشكل متباين',
  'Teams follow a documented process|تتبع الفرق إجراءً موثّقًا',
  'Owners measure results and address gaps|يقيس المسؤولون النتائج ويعالجون الفجوات',
  'Teams test improvements and verify the results|تختبر الفرق التحسينات وتتحقق من نتائجها',
]
export const industries = [
  'Construction|البناء',
  'Healthcare|الرعاية الصحية',
  'Retail|التجزئة',
  'Manufacturing|التصنيع',
  'Education|التعليم',
  'Technology|التقنية',
  'Logistics|الخدمات اللوجستية',
  'Professional services|الخدمات المهنية',
  'Hospitality|الضيافة',
  'Government|الحكومة',
  'Wholesale and Distribution|تجارة الجملة والتوزيع',
  'Nonprofit|غير ربحي',
  'Other|أخرى',
]
export const departments = [
  {
    short: 'Strategy|الاستراتيجية',
    name: 'Leadership & Strategy|القيادة والاستراتيجية',
    icon: 'Target',
    owner: 'Chief executive|الرئيس التنفيذي',
    impact: 5,
    effort: 2,
    cause:
      'Decision rights may sit with too few people.|قد تتركز صلاحيات القرار لدى عدد محدود من الأشخاص.',
    action:
      'Assign a deputy to each critical decision and test a handover.|عيّن بديلاً لكل قرار حاسم واختبر تسليم المسؤولية.',
    outcome:
      'Keep decisions moving when key staff are absent.|استمرار اتخاذ القرارات عند غياب الموظفين الرئيسيين.',
    q: [
      'Set measurable priorities for the year|تحديد أولويات سنوية قابلة للقياس',
      'Train deputies for critical roles|تدريب بدلاء للوظائف الحساسة',
      'Translate strategy into team targets|تحويل الاستراتيجية إلى أهداف للفرق',
      'Allocate budgets against strategic priorities|تخصيص الميزانيات وفق الأولويات',
      'Review progress with accountable owners|مراجعة التقدم مع المسؤولين',
      'Record the rationale for major decisions|تسجيل مبررات القرارات المهمة',
      'Check staff understanding of priorities|التحقق من فهم الموظفين للأولويات',
      'Adjust plans when market assumptions change|تعديل الخطط عند تغير افتراضات السوق',
      'Agree on one near-term outcome with team leads|الاتفاق مع قادة الفرق على نتيجة قريبة المدى',
    ],
  },
  {
    short: 'HR|الموارد البشرية',
    name: 'Human Resources|الموارد البشرية',
    icon: 'Users',
    owner: 'HR director|مدير الموارد البشرية',
    impact: 5,
    effort: 1,
    cause:
      'Managers may lack clear deadlines or a shared completion register.|قد تتأخر التقييمات لغياب مواعيد محددة أو سجل موحّد لمتابعة الإنجاز.',
    action:
      'Reconcile the staff roster with signed reviews and schedule every overdue meeting.|حدّد الموظفين الذين لم تُستكمل تقييماتهم، ونسّق مواعيد جلساتهم مع مديريهم.',
    outcome:
      'Give each employee documented feedback and identify retention risks sooner.|توثيق ملاحظات الأداء لكل موظف، ورصد مؤشرات تسرّب الكفاءات مبكرًا.',
    q: [
      'Complete annual performance reviews for all eligible employees|استكمال تقييم الأداء السنوي لجميع الموظفين المشمولين بالتقييم',
      'Investigate staff turnover and act on exit feedback|تحليل أسباب دوران الموظفين واتخاذ إجراءات بناءً على مقابلات الخروج',
      'Use consistent criteria for hiring|تطبيق معايير موحدة للتوظيف',
      'Review onboarding progress after 30 days|مراجعة تهيئة الموظف بعد 30 يومًا',
      'Map skill gaps to training plans|ربط فجوات المهارات بخطط التدريب',
      'Coach managers on feedback conversations|تدريب المديرين على تقديم الملاحظات',
      'Check pay decisions for consistency|التحقق من اتساق قرارات الأجور',
      'Measure whether training changes job performance|قياس أثر التدريب على الأداء الوظيفي',
      'Maintain a list of employees awaiting feedback|تحديث قائمة الموظفين المنتظرين للتقييم',
    ],
  },
  {
    short: 'Finance|المالية',
    name: 'Finance & Accounting|المالية والمحاسبة',
    icon: 'Landmark',
    owner: 'Finance director|المدير المالي',
    impact: 5,
    effort: 2,
    cause:
      'Financial controls may depend on manual checks at month-end.|قد تعتمد الرقابة على مراجعات يدوية في نهاية الشهر.',
    action:
      'Run a monthly variance review and assign each exception to a budget owner.|راجع الانحرافات شهريًا وأسند كل استثناء لمسؤول الميزانية.',
    outcome:
      'Spot margin pressure and cash shortages earlier.|رصد ضغوط الهامش ونقص السيولة مبكرًا.',
    q: [
      'Reconcile monthly accounts before close|مطابقة الحسابات الشهرية قبل الإقفال',
      'Track operating margin against plan|متابعة هامش التشغيل مقارنة بالخطة',
      'Refresh a rolling cash forecast|تحديث توقعات التدفق النقدي',
      'Separate payment approval from execution|فصل اعتماد المدفوعات عن تنفيذها',
      'Investigate overdue receivables|التحقق من الذمم المتأخرة',
      'Test budgets against downside scenarios|اختبار الميزانيات في سيناريوهات التراجع',
      'Check expense claims against policy|مراجعة المصروفات وفق السياسة',
      'Report material variances to leadership|إبلاغ القيادة بالانحرافات الجوهرية',
      'Assign reviewers to unreconciled balances|تعيين مراجعين للأرصدة غير المطابقة',
    ],
  },
  {
    short: 'Sales|المبيعات',
    name: 'Sales & Business Development|المبيعات وتطوير الأعمال',
    icon: 'TrendingUp',
    owner: 'Sales director|مدير المبيعات',
    impact: 4,
    effort: 2,
    cause:
      'Branches may use different definitions of a committed sale.|قد تختلف الفروع في تعريف الصفقة المؤكدة.',
    action:
      'Define pipeline stages and compare a weekly forecast with actual sales.|وحّد مراحل البيع وقارن التوقعات الأسبوعية بالمبيعات الفعلية.',
    outcome:
      'Improve forecasts and reduce last-minute changes.|تحسين تخطيط الطلب وتقليل تغييرات الطلبات المتأخرة.',
    q: [
      'Compare sales forecasts with actual results|مقارنة توقعات المبيعات بالنتائج الفعلية',
      'Agree on qualification criteria for prospects|توحيد معايير تأهيل العملاء المحتملين',
      'Keep opportunities and next steps up to date|تحديث الفرص والخطوات التالية',
      'Record reasons for lost deals|تسجيل أسباب خسارة الصفقات',
      'Review concentration in major accounts|مراجعة تركز المبيعات لدى كبار العملاء',
      'Approve discounts against margin limits|اعتماد الخصومات وفق حدود الهامش',
      'Confirm handover from sales to delivery|تأكيد التسليم من المبيعات إلى التنفيذ',
      'Coach representatives using deal reviews|تدريب المندوبين عبر مراجعة الصفقات',
      'Record expected close dates for open deals|تسجيل مواعيد الإغلاق المتوقعة للصفقات',
    ],
  },
  {
    short: 'Marketing|التسويق',
    name: 'Marketing & Branding|التسويق والعلامة التجارية',
    icon: 'Megaphone',
    owner: 'Marketing lead|مسؤول التسويق',
    impact: 3,
    effort: 1,
    cause:
      'Campaign records may lack a consistent link to customer outcomes.|قد تفتقر السجلات إلى رابط ثابت بين الحملات ونتائج العملاء.',
    action:
      'Tag campaign sources and review conversions by audience monthly.|صنّف مصادر الحملات وراجع التحويلات حسب الجمهور شهريًا.',
    outcome:
      'Direct spending toward channels with observable returns.|توجيه الإنفاق إلى القنوات ذات العائد القابل للقياس.',
    q: [
      'Measure conversions from each campaign|قياس التحويلات لكل حملة',
      'Validate audience needs through interviews|التحقق من احتياجات الجمهور بالمقابلات',
      'Apply a consistent brand voice|تطبيق أسلوب موحد للعلامة التجارية',
      'Test messages before broad campaigns|اختبار الرسائل قبل الحملات الواسعة',
      'Set channel budgets against clear goals|ربط ميزانيات القنوات بأهداف واضحة',
      'Trace leads to their original source|تتبع العملاء المحتملين إلى المصدر',
      'Review customer acquisition costs|مراجعة تكلفة اكتساب العميل',
      'Use sales feedback to adjust targeting|استخدام ملاحظات المبيعات لتحسين الاستهداف',
      'Set a named owner for campaign reporting|تعيين مسؤول عن تقارير الحملات',
    ],
  },
  {
    short: 'Operations|العمليات',
    name: 'Operations & Productivity|العمليات والإنتاجية',
    icon: 'Cog',
    owner: 'Operations director|مدير العمليات',
    impact: 5,
    effort: 2,
    cause:
      'Teams may rely on informal handovers and personal spreadsheets.|قد تعتمد الفرق على تسليم شفهي وجداول شخصية.',
    action:
      'Map one high-volume workflow and pilot a shared digital checklist.|ارسم خطوات عملية متكررة وجرّب قائمة تحقق رقمية مشتركة.',
    outcome:
      'Reduce rework and make handovers more reliable.|تقليل إعادة العمل وتحسين موثوقية التسليم.',
    q: [
      'Document critical workflows and keep instructions current|توثيق العمليات الحرجة وتحديث تعليماتها',
      'Reconcile stock movements with digital records|مطابقة حركة المخزون مع السجلات الرقمية',
      'Measure cycle time at bottlenecks|قياس وقت الدورة عند نقاط الاختناق',
      'Plan capacity against expected workload|تخطيط القدرة وفق حجم العمل المتوقع',
      'Audit shift handovers for omissions|تدقيق تسليم المناوبات للكشف عن النواقص',
      'Escalate missed delivery commitments|تصعيد حالات التأخر في التسليم',
      'Use maintenance logs to prevent downtime|استخدام سجلات الصيانة لمنع التوقف',
      'Check the effect of process changes|التحقق من أثر تغيير العمليات',
      'Assign a backup owner for undocumented tasks|تعيين بديل للمهام غير الموثقة',
    ],
  },
  {
    short: 'Technology|التقنية',
    name: 'IT & Digital Transformation|التقنية والتحول الرقمي',
    icon: 'Monitor',
    owner: 'IT lead|مسؤول التقنية',
    impact: 4,
    effort: 3,
    cause:
      'Disconnected tools may force staff to enter the same data twice.|قد تفرض الأنظمة المنفصلة إدخال البيانات مرتين.',
    action:
      'List duplicate entries and pilot a single source of records in one team.|احصر الإدخالات المتكررة وجرّب سجلًا موحدًا مع فريق واحد.',
    outcome:
      'Reduce manual errors and make records easier to reconcile.|تقليل الأخطاء اليدوية وتسهيل مطابقة السجلات.',
    q: [
      'Digitize repeated manual handoffs|رقمنة عمليات التسليم اليدوية المتكررة',
      'Review access when staff change roles|مراجعة الصلاحيات عند تغير الأدوار',
      'Test backups by restoring data|اختبار النسخ الاحتياطية باستعادة البيانات',
      'Assign ownership for core datasets|تعيين مسؤول لكل مجموعة بيانات رئيسية',
      'Track adoption after software rollouts|قياس استخدام البرمجيات بعد إطلاقها',
      'Prioritize technology requests by business value|ترتيب طلبات التقنية حسب قيمتها للأعمال',
      'Monitor service interruptions|متابعة انقطاع الخدمات',
      'Retire redundant systems safely|إيقاف الأنظمة المكررة بأمان',
      'Identify manual tasks that cause delays|تحديد المهام اليدوية المسببة للتأخير',
    ],
  },
  {
    short: 'Governance|الحوكمة',
    name: 'Governance, Risk & Compliance|الحوكمة والمخاطر والامتثال',
    icon: 'ShieldCheck',
    owner: 'Risk lead|مسؤول المخاطر',
    impact: 5,
    effort: 2,
    cause: 'Risk ownership may be unclear across teams.|قد تتداخل مسؤوليات المخاطر بين الفرق.',
    action:
      'Review the risk register with named owners and agree on escalation triggers.|راجع سجل المخاطر مع المسؤولين وحدد متى يلزم التصعيد.',
    outcome:
      'Respond earlier to incidents and limit disruption.|الاستجابة للحوادث مبكرًا والحد من التعطل.',
    q: [
      'Update key risks with owners and due dates|تحديث المخاطر الرئيسية مع المسؤولين والمواعيد',
      'Test continuity plans in realistic scenarios|اختبار خطط الاستمرارية في سيناريوهات واقعية',
      'Review obligations when activities change|مراجعة الالتزامات عند تغير الأنشطة',
      'Record and investigate policy exceptions|تسجيل استثناءات السياسات والتحقيق فيها',
      'Check whether controls work in practice|التحقق من فاعلية الضوابط عمليًا',
      'Escalate incidents against agreed limits|تصعيد الحوادث حسب الحدود المتفق عليها',
      'Protect confidential reporting channels|حماية قنوات الإبلاغ السري',
      'Verify closure of corrective actions|التحقق من إغلاق الإجراءات التصحيحية',
      'Keep a single list of open incidents|حفظ قائمة موحدة للحوادث المفتوحة',
    ],
  },
  {
    short: 'Customer experience|تجربة العميل',
    name: 'Customer Experience|تجربة العملاء',
    icon: 'Headphones',
    owner: 'Service manager|مدير خدمة العملاء',
    impact: 4,
    effort: 1,
    cause:
      'Cases may enter several queues without a clear escalation owner.|قد تتوزع الحالات بين قوائم دون مسؤول واضح للتصعيد.',
    action:
      'Assign each complaint an owner and review overdue cases daily.|عيّن مسؤولًا لكل شكوى وراجع الحالات المتأخرة يوميًا.',
    outcome: 'Shorten waiting times and reduce repeat contacts.|تقليص وقت الانتظار والحد من تكرار الاستفسارات.',
    q: [
      'Resolve complaints within the promised time|حل الشكاوى في الموعد المحدد',
      'Track recurring reasons for complaints|تتبع أسباب الشكاوى المتكررة',
      'Confirm resolution with the customer|تأكيد الحل مع العميل',
      'Measure satisfaction after service|قياس الرضا بعد الخدمة',
      'Share customer feedback with product teams|مشاركة آراء العملاء مع فرق المنتج',
      'Provide consistent answers across channels|توحيد الإجابات عبر القنوات',
      'Review churn indicators with account owners|مراجعة مؤشرات فقدان العملاء مع المسؤولين',
      'Test service improvements with customers|اختبار تحسينات الخدمة مع العملاء',
      'Review unassigned cases at shift start|مراجعة الحالات غير المسندة في بداية المناوبة',
    ],
  },
  {
    short: 'Procurement|المشتريات',
    name: 'Procurement & Supply Chain|المشتريات وسلسلة الإمداد',
    icon: 'Truck',
    owner: 'Procurement lead|مسؤول المشتريات',
    impact: 4,
    effort: 2,
    cause:
      'Supplier reviews may prioritize price over continuity.|قد تركز مراجعة الموردين على السعر أكثر من الاستمرارية.',
    action:
      'Review critical supplier performance and qualify a backup source.|قيّم تسليم الموردين الرئيسيين وأهّل مصدرًا احتياطيًا.',
    outcome: 'Limit disruption from late deliveries.|الحد من أثر تأخر التوريد.',
    q: [
      'Monitor supplier delivery against agreed dates|متابعة تسليم الموردين مقارنة بالمواعيد',
      'Qualify alternate suppliers for critical items|تأهيل موردين بدلاء للمواد الحرجة',
      'Compare bids on total cost|مقارنة العروض وفق التكلفة الكلية',
      'Match invoices to receipts and orders|مطابقة الفواتير بالمستندات والطلبات',
      'Review contract renewals before expiry|مراجعة العقود قبل انتهاء مدتها',
      'Check purchases against approval limits|التحقق من حدود اعتماد المشتريات',
      'Adjust reorder points for lead time|تعديل نقاط الطلب وفق مهلة التوريد',
      'Resolve recurring supplier defects|معالجة عيوب الموردين المتكررة',
      'Log late deliveries against purchase orders|تسجيل تأخر التسليم مقابل أوامر الشراء',
    ],
  },
  {
    short: 'Quality|الجودة',
    name: 'Quality Management|إدارة الجودة',
    icon: 'BadgeCheck',
    owner: 'Quality lead|مسؤول الجودة',
    impact: 4,
    effort: 2,
    cause:
      'Teams may close defects without verifying their cause.|قد تغلق الفرق العيوب دون التحقق من أسبابها.',
    action:
      'Review repeated defects and retest one corrective action after a month.|راجع العيوب المتكررة وأعد اختبار إجراء تصحيحي بعد شهر.',
    outcome: 'Prevent repeat defects and reduce wasted effort.|منع تكرار العيوب وتقليل الهدر.',
    q: [
      'Verify that fixes prevent repeat defects|التحقق من أن الحلول تمنع تكرار العيوب',
      'Define acceptance criteria before delivery|تحديد معايير القبول قبل التسليم',
      'Trace defects back to a process step|تتبع العيوب إلى خطوة محددة',
      'Review samples independently|مراجعة العينات بشكل مستقل',
      'Keep controlled versions of procedures|ضبط إصدارات الإجراءات',
      'Train staff on updated standards|تدريب الموظفين على المعايير المحدثة',
      'Measure the volume of rework|قياس حجم العمل المعاد',
      'Review audit results with process owners|مراجعة نتائج التدقيق مع أصحاب العمليات',
      'Log defects in a common register|تسجيل العيوب في سجل مشترك',
    ],
  },
  {
    short: 'Innovation|الابتكار',
    name: 'Innovation & AI Readiness|الابتكار والاستعداد للذكاء الاصطناعي',
    icon: 'Lightbulb',
    owner: 'Innovation lead|مسؤول الابتكار',
    impact: 3,
    effort: 2,
    cause:
      'Pilots may lack a baseline and clear review criteria.|قد تفتقر التجارب إلى خط أساس ومعايير للمراجعة.',
    action:
      'Pilot assisted document classification with human review and track corrections.|جرّب تصنيف المستندات بمراجعة بشرية وتتبع التصحيحات.',
    outcome: 'Test automation safely before expanding it.|اختبار الأتمتة بأمان قبل توسيعها.',
    q: [
      'Test automation ideas against a measured baseline|اختبار أفكار الأتمتة مقابل خط أساس مُقاس',
      'Check data quality before starting AI projects|فحص جودة البيانات قبل مشاريع الذكاء الاصطناعي',
      'Assign human review for AI-assisted decisions|تعيين مراجعة بشرية للقرارات المدعومة بالذكاء الاصطناعي',
      'Collect ideas from frontline teams|جمع أفكار فرق العمل الميدانية',
      'Fund small experiments with clear goals|تمويل تجارب صغيرة بأهداف محددة',
      'Review privacy risks before using new tools|مراجعة مخاطر الخصوصية قبل استخدام أدوات جديدة',
      'Train staff on acceptable AI use|تدريب الموظفين على الاستخدام المقبول للذكاء الاصطناعي',
      'Stop pilots that fail agreed criteria|إيقاف التجارب التي لا تحقق المعايير',
      'Identify low-risk repetitive tasks|تحديد المهام المتكررة منخفضة المخاطر',
    ],
  },
]
export const effort = ['', 'Low|منخفض', 'Medium|متوسط', 'High|مرتفع']
export const severity = ['Low|منخفض', 'Moderate|متوسط', 'High|مرتفع', 'Critical|حرج']
export type Translate = (s: string) => string
export const translate =
  (ar: boolean): Translate =>
  (s) =>
    ar ? (s.split('|')[1] ?? s) : s.split('|')[0]
