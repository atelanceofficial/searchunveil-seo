import type { Locale } from '@searchunveil/core';

const en = {
  title: 'Which plan fits your usage?',
  preview: 'Proposed prices. Subscriptions are not yet on sale.',
  hint: 'Count all sites together. Each repeat counts again.',
  peak: 'Busiest day (questions)',
  best: 'Lowest price that fits',
  invalid: 'Enter a whole number of 1 or more for each field.',
  daily: 'No plan covers that peak. The highest daily limit is {limit} questions.',
  inconsistent:
    'The busiest day cannot exceed the monthly total. The total must fit within 31 days at that pace.',
  unavailable: 'No plan covers all these needs. Try changing the options.',
  calendar: 'This schedule needs a month with at least {days} days.',
};

export const planFinderText: Record<Locale, typeof en> = {
  en,
  tr: {
    title: 'Hangi paket size uygun?',
    preview: 'Fiyatlar taslak aşamasında. Abonelikler henüz satışa açılmadı.',
    hint: 'Tüm sitelerinizi birlikte hesaplayın. Her tekrar ayrı sayılır.',
    peak: 'En yoğun gündeki soru',
    best: 'En uygun fiyatlı seçenek',
    invalid: 'Her alana en az 1 olacak şekilde tam sayı girin.',
    daily: 'Bu yoğunluk için uygun paket yok. En yüksek günlük sınır {limit} soru.',
    inconsistent:
      'Günlük sayı aylık toplamı geçemez. Bu hızla aylık toplama en fazla 31 günde ulaşılabilmeli.',
    unavailable: 'Tüm ihtiyaçlarınızı karşılayan bir paket yok. Seçenekleri değiştirebilirsiniz.',
    calendar: 'Bu kullanım için ayın en az {days} gün sürmesi gerekir.',
  },
  de: {
    title: 'Welcher Tarif passt zu Ihnen?',
    preview: 'Vorläufige Preise. Abos sind noch nicht erhältlich.',
    hint: 'Zählen Sie alle Websites zusammen. Jede Wiederholung zählt erneut.',
    peak: 'Fragen am stärksten Tag',
    best: 'Günstigster passender Tarif',
    invalid: 'Geben Sie in jedem Feld eine ganze Zahl ab 1 ein.',
    daily: 'Kein Tarif deckt diesen Bedarf. Das höchste Tageslimit liegt bei {limit} Fragen.',
    inconsistent:
      'Die Tageszahl darf die Monatssumme nicht übersteigen. Die Summe muss in 31 Tagen erreichbar sein.',
    unavailable: 'Kein Tarif erfüllt alle Anforderungen. Passen Sie die Optionen an.',
    calendar: 'Dafür muss der Monat mindestens {days} Tage haben.',
  },
  es: {
    title: '¿Qué plan te conviene?',
    preview: 'Precios provisionales. Las suscripciones aún no están a la venta.',
    hint: 'Suma todos tus sitios. Cada repetición cuenta de nuevo.',
    peak: 'Preguntas el día de mayor uso',
    best: 'Plan compatible más económico',
    invalid: 'Introduce un número entero de 1 o más en cada campo.',
    daily: 'Ningún plan admite ese volumen. El límite diario más alto es de {limit} preguntas.',
    inconsistent:
      'La cifra diaria no puede superar el total mensual. Debes poder alcanzar el total en 31 días.',
    unavailable: 'Ningún plan cubre todas tus necesidades. Prueba a cambiar las opciones.',
    calendar: 'Este volumen requiere un mes de al menos {days} días.',
  },
  fr: {
    title: 'Quel forfait vous convient\u202f?',
    preview: 'Tarifs provisoires. La vente des abonnements n’a pas encore commencé.',
    hint: 'Additionnez tous vos sites. Chaque répétition compte à nouveau.',
    peak: 'Questions le jour le plus chargé',
    best: 'Forfait adapté le moins cher',
    invalid: 'Saisissez un nombre entier supérieur ou égal à 1 dans chaque champ.',
    daily:
      'Aucun forfait ne couvre ce pic. La limite quotidienne maximale est de {limit} questions.',
    inconsistent:
      'Le pic journalier ne peut pas dépasser le total mensuel. Ce total doit être réalisable en 31 jours.',
    unavailable: 'Aucun forfait ne couvre tous ces besoins. Essayez d’autres options.',
    calendar: 'Ce volume exige un mois d’au moins {days} jours.',
  },
  ar: {
    title: 'ما الباقة التي تناسب استخدامك؟',
    preview: 'الأسعار مقترحة. الاشتراكات غير متاحة للشراء بعد.',
    hint: 'اجمع استخدام كل المواقع. يُحسب كل تكرار على حدة.',
    peak: 'الأسئلة في أكثر الأيام نشاطًا',
    best: 'أقل الباقات المناسبة سعرًا',
    invalid: 'أدخل عددًا صحيحًا لا يقل عن 1 في كل حقل.',
    daily: 'لا توجد باقة تغطي هذا العدد. أعلى حد يومي هو {limit} سؤالًا.',
    inconsistent:
      'لا يمكن أن يتجاوز عدد الأسئلة اليومي إجمالي الشهر. يجب أن تتمكن من بلوغ الإجمالي خلال 31 يومًا.',
    unavailable: 'لا توجد باقة تلبي كل هذه الاحتياجات. جرّب تعديل الخيارات.',
    calendar: 'يتطلب هذا الاستخدام شهرًا فيه {days} يومًا على الأقل.',
  },
  'zh-CN': {
    title: '哪个方案适合你？',
    preview: '价格为暂定价格，订阅尚未开放购买。',
    hint: '请合计所有网站的用量。重复提问会再次计入。',
    peak: '最繁忙一天的提问数',
    best: '满足需求的最低价方案',
    invalid: '请在每个字段中输入不小于 1 的整数。',
    daily: '没有方案能满足这个峰值。每天最多可提问 {limit} 次。',
    inconsistent: '单日峰值不能超过每月总量，且按此峰值须能在 31 天内达到总量。',
    unavailable: '没有方案能满足全部需求。请尝试调整选项。',
    calendar: '该用量要求当月至少有 {days} 天。',
  },
};
