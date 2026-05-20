const supabase = require('../configs/supabase');

const userService = {
    signUpPhone: async (phone, password, fullName) => {
        const fakeEmail = `${phone.replace('+', '')}@library.com`;

        // 1. Tạo User bên Auth
        const { data, error } = await supabase.auth.signUp({
            email: fakeEmail,
            password: password,
        });

        if (error) throw error;

        // 2. Chèn vào bảng profiles với SĐT thật
        if (data.user) {
            const { error: profileError } = await supabase
                .from('profiles')
                .insert([{ 
                    id: data.user.id, 
                    full_name: fullName, 
                    phone: phone, 
                    status: 'Free' // Mặc định tạo mới là Free, muốn VIP thì phải nâng cấp
                }]);
            if (profileError) throw profileError;
        }
        return data;
    },

    signInPhone: async (phone, password) => {
        const fakeEmail = `${phone.replace('+', '')}@library.com`;
        
        const { data, error } = await supabase.auth.signInWithPassword({
            email: fakeEmail,
            password: password,
        });

        if (error) throw error;

        // Lấy kèm profile thực tế từ Database
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();
        
        if (profileError) throw profileError;
        
        return { ...data, profile };
    }
};

module.exports = userService;