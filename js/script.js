/**
 * تطبيق حساب أيام الحضور الشهرية والسنوية
 * Version 2.0 - محسّن وخالي من الأخطاء
 */

// ===================================
// 1. البيانات والثوابت
// ===================================

const APP_CONFIG = {
    MONTHS: [
        "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
        "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
    ],
    DAY_NAMES: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    FRIDAY: 5,
    YEARS_RANGE: 20,
    ANIMATION_DURATION: 500
};

// ===================================
// 2. إدارة عناصر DOM
// ===================================

const DOM = {
    // عناصر الإدخال
    yearSelect: null,
    monthSelect: null,
    annualCalculation: null,
    calculateBtn: null,
    saveBtn: null,
    
    // عناصر النتائج الشهرية
    group1Result: null,
    group2Result: null,
    group1Days: null,
    group2Days: null,
    totalResult: null,
    weekendResult: null,
    workdaysResult: null,
    
    // عناصر النتائج السنوية
    monthlyResults: null,
    annualResults: null,
    annualTableBody: null,
    annualGroup1Total: null,
    annualGroup2Total: null,
    annualDaysTotal: null,
    annualWeekendTotal: null,
    
    /**
     * تهيئة جميع عناصر DOM
     */
    init() {
        this.yearSelect = this.getElement('yearSelect');
        this.monthSelect = this.getElement('monthSelect');
        this.annualCalculation = this.getElement('annualCalculation');
        this.calculateBtn = this.getElement('calculateBtn');
        this.saveBtn = this.getElement('saveBtn');
        this.group1Result = this.getElement('group1Result');
        this.group2Result = this.getElement('group2Result');
        this.group1Days = this.getElement('group1Days');
        this.group2Days = this.getElement('group2Days');
        this.totalResult = this.getElement('totalResult');
        this.weekendResult = this.getElement('weekendResult');
        this.workdaysResult = this.getElement('workdaysResult');
        this.monthlyResults = this.getElement('monthlyResults');
        this.annualResults = this.getElement('annualResults');
        this.annualTableBody = this.getElement('annualTableBody');
        this.annualGroup1Total = this.getElement('annualGroup1Total');
        this.annualGroup2Total = this.getElement('annualGroup2Total');
        this.annualDaysTotal = this.getElement('annualDaysTotal');
        this.annualWeekendTotal = this.getElement('annualWeekendTotal');
        
        return this.validateElements();
    },
    
    /**
     * الحصول على عنصر من DOM مع معالجة الأخطاء
     */
    getElement(id) {
        const element = document.getElementById(id);
        if (!element) {
            console.warn(`⚠️ العنصر '${id}' غير موجود في الصفحة`);
        }
        return element;
    },
    
    /**
     * التحقق من وجود جميع العناصر المطلوبة
     */
    validateElements() {
        const requiredElements = [
            'yearSelect', 'monthSelect', 'annualCalculation', 'calculateBtn', 'saveBtn',
            'group1Result', 'group2Result', 'group1Days', 'group2Days',
            'totalResult', 'weekendResult', 'workdaysResult',
            'monthlyResults', 'annualResults', 'annualTableBody',
            'annualGroup1Total', 'annualGroup2Total', 'annualDaysTotal', 'annualWeekendTotal'
        ];
        
        const missingElements = requiredElements.filter(key => !this[key]);
        
        if (missingElements.length > 0) {
            console.error(`❌ العناصر التالية مفقودة: ${missingElements.join(', ')}`);
            return false;
        }
        
        return true;
    }
};

// ===================================
// 3. دوال الحساب الأساسية
// ===================================

const Calculator = {
    /**
     * حساب عدد الأيام في الشهر
     * @param {number} year - السنة
     * @param {number} month - رقم الشهر (1-12)
     * @returns {number} عدد أيام الشهر
     */
    getDaysInMonth(year, month) {
        if (month < 1 || month > 12) {
            console.error(`❌ رقم الشهر غير صحيح: ${month}`);
            return 0;
        }
        return new Date(year, month, 0).getDate();
    },
    
    /**
     * الحصول على يوم الأسبوع لتاريخ معين
     * @param {number} year - السنة
     * @param {number} month - رقم الشهر (1-12)
     * @param {number} day - رقم اليوم في الشهر
     * @returns {number} رقم يوم الأسبوع (0=الأحد، 6=السبت)
     */
    getDayOfWeek(year, month, day) {
        return new Date(year, month - 1, day).getDay();
    },
    
    /**
     * عد أيام المجموعة في شهر معين
     * @param {number} year - السنة
     * @param {number} month - رقم الشهر (1-12)
     * @param {number[]} groupDays - مصفوفة أرقام الأيام المختارة
     * @returns {number} عدد أيام المجموعة في الشهر
     */
    countGroupDays(year, month, groupDays) {
        if (!Array.isArray(groupDays) || groupDays.length === 0) {
            return 0;
        }
        
        const daysInMonth = this.getDaysInMonth(year, month);
        let count = 0;
        
        for (let day = 1; day <= daysInMonth; day++) {
            const weekday = this.getDayOfWeek(year, month, day);
            if (groupDays.includes(weekday)) {
                count++;
            }
        }
        
        return count;
    },
    
    /**
     * عد أيام الجمعة في شهر معين
     * @param {number} year - السنة
     * @param {number} month - رقم الشهر (1-12)
     * @returns {number} عدد أيام الجمعة
     */
    countFridays(year, month) {
        return this.countGroupDays(year, month, [APP_CONFIG.FRIDAY]);
    }
};

// ===================================
// 4. إدارة الاختيارات والعرض
// ===================================

const SelectionManager = {
    /**
     * الحصول على الأيام المختارة لمجموعة معينة
     * @param {string} groupName - اسم المجموعة (group1 أو group2)
     * @returns {number[]} مصفوفة أرقام الأيام المختارة
     */
    getGroupDays(groupName) {
        const checkboxes = document.querySelectorAll(`input[name="${groupName}"]:checked`);
        const days = [];
        
        checkboxes.forEach(checkbox => {
            const value = parseInt(checkbox.value);
            if (!isNaN(value) && value >= 0 && value <= 6) {
                days.push(value);
            }
        });
        
        return days;
    },
    
    /**
     * الحصول على أسماء الأيام المختارة
     * @param {string} groupName - اسم المجموعة
     * @returns {string[]} مصفوفة أسماء الأيام
     */
    getSelectedDayNames(groupName) {
        const days = this.getGroupDays(groupName);
        return days.map(dayNum => APP_CONFIG.DAY_NAMES[dayNum]);
    },
    
    /**
     * التحقق من صحة الاختيارات
     * @returns {boolean} true إذا كانت الاختيارات صحيحة
     */
    validateSelections() {
        const group1Days = this.getGroupDays('group1');
        const group2Days = this.getGroupDays('group2');
        
        if (group1Days.length === 0) {
            this.showError('يرجى اختيار أيام على الأقل للمجموعة الأولى');
            return false;
        }
        
        if (group2Days.length === 0) {
            this.showError('يرجى اختيار أيام على الأقل للمجموعة الثانية');
            return false;
        }
        
        return true;
    },
    
    /**
     * تحديث عرض الأيام المختارة
     */
    updateDisplay() {
        const group1Names = this.getSelectedDayNames('group1');
        const group2Names = this.getSelectedDayNames('group2');
        
        DOM.group1Days.textContent = `(${group1Names.join('، ')})`;
        DOM.group2Days.textContent = `(${group2Names.join('، ')})`;
    },
    
    /**
     * عرض رسالة خطأ
     */
    showError(message) {
        alert(`⚠️ ${message}`);
    }
};

// ===================================
// 5. إدارة النتائج والعرض
// ===================================

const ResultsManager = {
    /**
     * تحديث قيمة النتيجة مع تأثير بصري
     */
    updateResult(element, value) {
        if (!element) return;
        
        element.textContent = value;
        element.classList.add('value-updated');
        
        setTimeout(() => {
            element.classList.remove('value-updated');
        }, APP_CONFIG.ANIMATION_DURATION);
    },
    
    /**
     * حساب ومعالجة التقرير الشهري
     */
    calculateMonthly(year, month) {
        const group1Days = SelectionManager.getGroupDays('group1');
        const group2Days = SelectionManager.getGroupDays('group2');
        
        if (!SelectionManager.validateSelections()) {
            return false;
        }
        
        try {
            const group1Count = Calculator.countGroupDays(year, month, group1Days);
            const group2Count = Calculator.countGroupDays(year, month, group2Days);
            const totalDays = Calculator.getDaysInMonth(year, month);
            const fridayDays = Calculator.countFridays(year, month);
            const workdays = totalDays - fridayDays;
            
            this.updateResult(DOM.group1Result, `${group1Count} يوم`);
            this.updateResult(DOM.group2Result, `${group2Count} يوم`);
            this.updateResult(DOM.totalResult, `${totalDays} يوم`);
            this.updateResult(DOM.weekendResult, `${fridayDays} يوم`);
            this.updateResult(DOM.workdaysResult, `${workdays} يوم`);
            
            return true;
        } catch (error) {
            console.error('❌ خطأ في حساب التقرير الشهري:', error);
            SelectionManager.showError('حدث خطأ في الحساب. يرجى المحاولة مرة أخرى.');
            return false;
        }
    },
    
    /**
     * حساب البيانات السنوية
     * @returns {Object|null} البيانات السنوية أو null إذا حدث خطأ
     */
    calculateAnnualData(year) {
        const group1Days = SelectionManager.getGroupDays('group1');
        const group2Days = SelectionManager.getGroupDays('group2');
        
        if (!SelectionManager.validateSelections()) {
            return null;
        }
        
        try {
            const monthlyData = [];
            const totals = {
                group1: 0,
                group2: 0,
                days: 0,
                weekend: 0
            };
            
            for (let month = 1; month <= 12; month++) {
                const group1Count = Calculator.countGroupDays(year, month, group1Days);
                const group2Count = Calculator.countGroupDays(year, month, group2Days);
                const totalDays = Calculator.getDaysInMonth(year, month);
                const fridayDays = Calculator.countFridays(year, month);
                
                monthlyData.push({
                    month: APP_CONFIG.MONTHS[month - 1],
                    monthNum: month,
                    group1: group1Count,
                    group2: group2Count,
                    totalDays: totalDays,
                    fridays: fridayDays
                });
                
                totals.group1 += group1Count;
                totals.group2 += group2Count;
                totals.days += totalDays;
                totals.weekend += fridayDays;
            }
            
            return { monthlyData, totals };
        } catch (error) {
            console.error('❌ خطأ في حساب البيانات السنوية:', error);
            SelectionManager.showError('حدث خطأ في الحساب السنوي.');
            return null;
        }
    },
    
    /**
     * عرض التقرير السنوي
     */
    displayAnnualReport(annualData) {
        if (!annualData) return false;
        
        // تفريغ الجدول
        DOM.annualTableBody.innerHTML = '';
        
        // إضافة صفوف الجدول
        annualData.monthlyData.forEach(month => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${month.month}</td>
                <td>${month.group1}</td>
                <td>${month.group2}</td>
                <td>${month.totalDays}</td>
                <td>${month.fridays}</td>
            `;
            DOM.annualTableBody.appendChild(row);
        });
        
        // تحديث المجاميع
        this.updateResult(DOM.annualGroup1Total, annualData.totals.group1);
        this.updateResult(DOM.annualGroup2Total, annualData.totals.group2);
        this.updateResult(DOM.annualDaysTotal, annualData.totals.days);
        this.updateResult(DOM.annualWeekendTotal, annualData.totals.weekend);
        
        return true;
    }
};

// ===================================
// 6. إدارة واجهة المستخدم
// ===================================

const UIManager = {
    /**
     * تهيئة السنوات في القائمة المنسدلة
     */
    initYears() {
        const currentYear = new Date().getFullYear();
        const yearSelect = DOM.yearSelect;
        
        // إضافة خيار افتراضي
        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = '-- اختر السنة --';
        yearSelect.appendChild(defaultOption);
        
        for (let i = 0; i < APP_CONFIG.YEARS_RANGE; i++) {
            const year = currentYear + i;
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year;
            yearSelect.appendChild(option);
        }
        
        // اختيار السنة الحالية تلقائياً
        yearSelect.value = currentYear;
    },
    
    /**
     * تعيين الشهر الحالي
     */
    setCurrentMonth() {
        const currentMonth = new Date().getMonth() + 1;
        DOM.monthSelect.value = currentMonth;
    },
    
    /**
     * تبديل وضع الحساب (شهري/سنوي)
     */
    toggleCalculationMode() {
        if (DOM.annualCalculation.checked) {
            DOM.monthSelect.value = '0';
            DOM.monthSelect.disabled = true;
            DOM.monthlyResults.style.display = 'none';
            DOM.annualResults.style.display = 'block';
        } else {
            DOM.monthSelect.disabled = false;
            DOM.monthlyResults.style.display = 'block';
            DOM.annualResults.style.display = 'none';
        }
    }
};

// ===================================
// 7. إدارة حفظ الملفات
// ===================================

const FileManager = {
    /**
     * حفظ التقرير السنوي كملف نصي
     */
    saveAnnualReport(year, annualData) {
        if (!annualData) return false;
        
        try {
            const group1Names = SelectionManager.getSelectedDayNames('group1');
            const group2Names = SelectionManager.getSelectedDayNames('group2');
            
            let content = `تقرير أيام الحضور السنوي - ${year}\n`;
            content += '='.repeat(70) + '\n\n';
            
            content += `المجموعة الأولى: ${group1Names.join('، ')}\n`;
            content += `المجموعة الثانية: ${group2Names.join('، ')}\n\n`;
            
            content += 'الشهر\t\tالمجموعة الأولى\tالمجموعة الثانية\tالإجمالي\tأيام الإجازة\n';
            content += '-'.repeat(70) + '\n';
            
            annualData.monthlyData.forEach(month => {
                content += `${month.month}\t\t${month.group1}\t\t${month.group2}\t\t${month.totalDays}\t${month.fridays}\n`;
            });
            
            content += '-'.repeat(70) + '\n';
            content += `المجموع السنوي\t\t${annualData.totals.group1}\t\t${annualData.totals.group2}\t\t${annualData.totals.days}\t${annualData.totals.weekend}\n\n`;
            content += `تم إنشاء التقرير في: ${new Date().toLocaleString('ar-SA')}\n`;
            
            return this.downloadFile(content, `تقرير_أيام_الحضور_${year}.txt`);
        } catch (error) {
            console.error('❌ خطأ في حفظ الملف:', error);
            SelectionManager.showError('حدث خطأ في حفظ الملف.');
            return false;
        }
    },
    
    /**
     * تحميل ملف نصي
     */
    downloadFile(content, filename) {
        try {
            const blob = new Blob([content], { type: 'text/plain; charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            
            alert(`✅ تم حفظ التقرير السنوي بنجاح: ${filename}`);
            return true;
        } catch (error) {
            console.error('❌ خطأ في تحميل الملف:', error);
            return false;
        }
    }
};

// ===================================
// 8. إدارة الأحداث الرئيسية
// ===================================

const EventManager = {
    /**
     * معالج زر الحساب
     */
    handleCalculate() {
        const year = parseInt(DOM.yearSelect.value);
        const month = parseInt(DOM.monthSelect.value);
        const isAnnual = DOM.annualCalculation.checked;
        
        // التحقق من صحة المدخلات
        if (!year || year < 1900) {
            SelectionManager.showError('يرجى اختيار سنة صحيحة');
            return;
        }
        
        if (!isAnnual && (!month || month < 1 || month > 12)) {
            SelectionManager.showError('يرجى اختيار شهراً صحيحاً');
            return;
        }
        
        if (isAnnual) {
            const annualData = ResultsManager.calculateAnnualData(year);
            if (annualData) {
                ResultsManager.displayAnnualReport(annualData);
            }
        } else {
            ResultsManager.calculateMonthly(year, month);
        }
    },
    
    /**
     * معالج زر الحفظ
     */
    handleSave() {
        const year = parseInt(DOM.yearSelect.value);
        
        if (!year || year < 1900) {
            SelectionManager.showError('يرجى اختيار سنة صحيحة أولاً');
            return;
        }
        
        const annualData = ResultsManager.calculateAnnualData(year);
        if (annualData) {
            FileManager.saveAnnualReport(year, annualData);
        }
    },
    
    /**
     * ربط جميع الأحداث
     */
    attachEventListeners() {
        DOM.calculateBtn.addEventListener('click', () => this.handleCalculate());
        DOM.saveBtn.addEventListener('click', () => this.handleSave());
        DOM.annualCalculation.addEventListener('change', () => UIManager.toggleCalculationMode());
        
        // تحديث عرض الأيام عند تغييرها
        document.querySelectorAll('input[name="group1"], input[name="group2"]').forEach(checkbox => {
            checkbox.addEventListener('change', () => SelectionManager.updateDisplay());
        });
        
        // حساب تلقائي عند تغيير السنة أو الشهر
        DOM.yearSelect.addEventListener('change', () => this.handleCalculate());
        DOM.monthSelect.addEventListener('change', () => {
            if (!DOM.annualCalculation.checked) {
                this.handleCalculate();
            }
        });
    }
};

// ===================================
// 9. تهيئة التطبيق
// ===================================

function initApp() {
    console.log('🚀 بدء تهيئة التطبيق...');
    
    // التحقق من وجود جميع العناصر
    if (!DOM.init()) {
        console.error('❌ فشل تهيئة التطبيق: عناصر مفقودة');
        alert('خطأ: بعض عناصر الصفحة مفقودة. يرجى التحقق من ملف HTML.');
        return;
    }
    
    try {
        // تهيئة واجهة المستخدم
        UIManager.initYears();
        UIManager.setCurrentMonth();
        SelectionManager.updateDisplay();
        
        // ربط الأحداث
        EventManager.attachEventListeners();
        
        // حساب تلقائي عند التحميل
        EventManager.handleCalculate();
        
        console.log('✅ تم تهيئة التطبيق بنجاح');
    } catch (error) {
        console.error('❌ خطأ غير متوقع أثناء التهيئة:', error);
        alert('حدث خطأ غير متوقع. يرجى تحديث الصفحة.');
    }
}

// بدء التطبيق عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', initApp);

// معالج الأخطاء العام
window.addEventListener('error', (event) => {
    console.error('❌ خطأ غير متوقع:', event.error);
});
