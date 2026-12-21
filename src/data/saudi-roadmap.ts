// Practical checkpoints for the five highest-priority findings in the fictional Saudi example.
// Keyed by practice, never by rank. Ratings and priority are owned by the scoring engine.
export const saudiRoadmap: Record<string, readonly [string, string, string]> = {
  '1.0': [
    'Match the 144 signed appraisals to the roster and assign the remaining 96 to shift supervisors.|طابق التقييمات الموقّعة وعددها 144 مع كشف الموظفين، ووزّع ما تبقّى من تقييمات وعددها 96 على مشرفي المناوبات.',
    'Schedule appraisal meetings between routes and record each driver’s training needs.|حدّد مواعيد التقييم بين الرحلات وسجّل الاحتياجات التدريبية لكل سائق.',
    'Check signed reviews against the roster at each branch and close outstanding cases.|راجع سجلات التقييم الموقّعة في كل فرع واستكمل الحالات المعلّقة.',
  ],
  '5.0': [
    'Map refrigerated shipments from loading to receipt. Record the custodian and temperature at each handoff.|حدّد مراحل نقل الشحنة المبرّدة من التحميل حتى الاستلام، وسجّل اسم المسؤول ودرجة الحرارة عند كل تسليم.',
    'Pilot a single digital handoff log on the Riyadh–Dammam route and reconcile it with warehouse records.|جرّب سجل تسليم إلكترونيًا موحّدًا على خط الرياض والدمام، وطابقه مع سجلات المستودع.',
    'Investigate temperature excursions and adopt the revised procedure across all three branches.|حلّل أسباب تجاوز حدود الحرارة وعمّم إجراءات التسليم المحدّثة على الفروع الثلاثة.',
  ],
  '8.0': [
    'Consolidate loss claims by shipment ID, recording the branch, case owner and agreed deadline.|وحّد سجل مطالبات فقد الشحنات برقم الشحنة، وحدّد الفرع ومسؤول المطالبة وموعد الرد المتفق عليه.',
    'Alert branch supervisors before a claim is overdue and notify customers of the next step.|نبّه مشرف الفرع قبل انتهاء مهلة الرد وأبلغ العميل بالإجراء التالي.',
    'Compare resolution times by branch and correct the most frequent cause of delay.|قارن زمن إغلاق المطالبات بين الفروع وعالج السبب الأكثر تكرارًا للتأخير.',
  ],
  '3.0': [
    'Compare forecast shipment volumes with actual bookings by route and major account.|قارن أعداد الشحنات المتوقعة بالحجوزات الفعلية لكل مسار وعميل رئيسي.',
    'Review seasonal demand with dispatch before reserving trucks and warehouse space.|راجع الطلب الموسمي مع فريق النقل قبل حجز الشاحنات ومساحات التخزين.',
    'Measure forecast error by route and use the results to update next quarter’s capacity plan.|قِس انحراف التوقعات لكل مسار وحدّث خطة الطاقة الاستيعابية للربع المقبل.',
  ],
  '6.0': [
    'Identify depot scans that fail to update shipment tracking or create duplicate stock entries.|احصر عمليات المسح التي لا تظهر في نظام التتبع أو تتسبب في تكرار قيد المخزون.',
    'Test automatic synchronization after a network outage at one depot, using shipment IDs to prevent duplicates.|اختبر المزامنة التلقائية بعد انقطاع الشبكة في أحد المستودعات، واستخدم رقم الشحنة لمنع تكرار القيد.',
    'Reconcile scan events with tracking records daily and assign failed updates to the support team.|طابق عمليات المسح مع سجلات التتبع يوميًا وأحِل التحديثات المتعثّرة إلى فريق الدعم التقني.',
  ],
}
