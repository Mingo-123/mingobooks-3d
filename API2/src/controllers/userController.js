const supabase = require('../configs/supabase');
const userService = require('../services/userService');

const userController = {
    // 1. Tìm kiếm và lọc danh mục sách đổ ra Home
    search: async (req, res) => {
        try {
            const { q, category } = req.query;
            let query = supabase.from('books').select('*');
            if (q) query = query.or(`title.ilike.%${q}%,author.ilike.%${q}%`);
            if (category && category !== 'Tất cả') query = query.eq('category', category);
            
            const { data, error } = await query;
            if (error) throw error;
            return res.json(data || []);
        } catch (err) { 
            return res.status(500).json([]); 
        }
    },

    // 2. Đăng nhập
    login: async (req, res) => {
        try {
            const { phone, password } = req.body;
            const result = await userService.signInPhone(phone, password);
            return res.json({
                id: result.user.id,
                profile: {
                    full_name: result.profile?.full_name || "Độc giả",
                    status: result.profile?.status || "Free"
                }
            });
        } catch (e) {
            return res.status(400).json({ error: "Thông tin đăng nhập không chính xác!" });
        }
    },

    // 3. Đăng ký
    register: async (req, res) => {
        try {
            const { phone, password, fullName } = req.body;
            await userService.signUpPhone(phone, password, fullName);
            return res.status(201).json({ success: true });
        } catch (e) { 
            return res.status(400).json({ error: e.message }); 
        }
    },

    // 4. Đọc nội dung sách và kiểm tra điều kiện tài khoản VIP
    readBook: async (req, res) => {
        try {
            const { id } = req.params;
            const { user_id, status } = req.query; // Nhận trạng thái Free/Premium từ client truyền lên

            // Lấy thông tin sách
            const { data: book, error: bookError } = await supabase.from('books').select('*').eq('id', id).single();
            if (bookError || !book) return res.status(404).json({ message: "Không tìm thấy sách!" });

            // KIỂM TRA VIP CHUẨN: Sách Premium mà tài khoản không phải Premium thì chặn đứng
            if (book.is_premium && status !== 'Premium') {
                return res.status(403).json({ message: "Sách thuộc đặc quyền Premium. Vui lòng nâng cấp tài khoản VIP để tiếp tục đọc!" });
            }

            // Lấy vị trí đọc cũ từ lịch sử đọc (nếu có)
            const { data: history } = await supabase.from('reading_history').select('last_position').eq('user_id', user_id).eq('book_id', id).single();
            
            return res.json({ data: book, lastPosition: history?.last_position || "" });
        } catch (err) { 
            return res.status(500).json({ error: err.message }); 
        }
    },

    // 5. Lấy toàn bộ bình luận của cuốn sách
    getReviews: async (req, res) => {
        try {
            const { id } = req.params;
            const { data } = await supabase.from('reviews').select('*').eq('book_id', id);
            return res.json(data || []);
        } catch (e) {
            return res.status(500).json([]);
        }
    },

    // 6. Đăng tải bình luận mới
    postReview: async (req, res) => {
        try {
            const { bookId, comment, userName, userId } = req.body; 
            const { error } = await supabase
                .from('reviews')
                .insert([{ book_id: bookId, comment: comment, user_name: userName, user_id: userId }]);
            if (error) throw error;
            return res.json({ success: true });
        } catch (e) { 
            return res.status(500).json({ error: e.message }); 
        }
    }
};

module.exports = userController;