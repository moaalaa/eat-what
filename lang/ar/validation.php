<?php

return [
    'accepted'         => 'يجب قبول حقل :attribute.',
    'boolean'          => 'يجب أن تكون قيمة حقل :attribute صحيحة أو خاطئة.',
    'confirmed'        => 'تأكيد :attribute غير مطابق.',
    'current_password' => 'كلمة المرور الحالية غير صحيحة.',
    'email'            => 'يجب أن يكون :attribute عنوان بريد إلكتروني صالحًا.',
    'in'               => 'قيمة :attribute المحددة غير صالحة.',
    'lowercase'        => 'يجب أن يكون :attribute بأحرف صغيرة.',
    'max'              => [
        'numeric' => 'يجب ألا تتجاوز قيمة :attribute العدد :max.',
        'string'  => 'يجب ألا يتجاوز طول :attribute عدد :max حرفًا.',
    ],
    'min' => [
        'numeric' => 'يجب أن تكون قيمة :attribute على الأقل :min.',
        'string'  => 'يجب أن يكون طول :attribute على الأقل :min أحرف.',
    ],
    'password' => [
        'letters'       => 'يجب أن يحتوي :attribute على حرف واحد على الأقل.',
        'mixed'         => 'يجب أن يحتوي :attribute على حرف كبير وحرف صغير على الأقل.',
        'numbers'       => 'يجب أن يحتوي :attribute على رقم واحد على الأقل.',
        'symbols'       => 'يجب أن يحتوي :attribute على رمز واحد على الأقل.',
        'uncompromised' => 'تم تسريب :attribute مسبقًا. يرجى اختيار قيمة أخرى.',
    ],
    'required'   => 'حقل :attribute مطلوب.',
    'string'     => 'يجب أن يكون :attribute نصًا.',
    'unique'     => 'قيمة :attribute مستخدمة بالفعل.',
    'attributes' => [
        'current_password' => 'كلمة المرور الحالية',
        'email'            => 'البريد الإلكتروني',
        'locale'           => 'اللغة',
        'name'             => 'الاسم',
        'password'         => 'كلمة المرور',
        'token'            => 'رمز الاستعادة',
    ],
];
