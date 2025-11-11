// 1. 필요한 도구들 불러오기
const express = require('express');    // 서버 제작 도구
const mysql = require('mysql2');     // DB 연결 도구
const cors = require('cors');        // 통신 허용 도구
const bcrypt = require('bcrypt');    // 암호화 도구
const app = express();               // express 앱 생성
const port = 3000;                   // 서버가 3000번 포트(문)에서 대기

// 2. 서버 기본 설정
app.use(cors());                      // 프론트엔드 요청 허용
app.use(express.json());              // 프론트엔드가 보낸 JSON 데이터를 읽을 수 있게 설정

// 3. DB 연결 설정
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '0930',               // 🚨 본인 MySQL 비밀번호
    database: 'your_game_database'  // 🚨 본인 MySQL 데이터베이스 이름
});

connection.connect(err => {
    if (err) {
        console.error('❌ MySQL 연결 실패:', err);
        return;
    }
    console.log('✅ MySQL에 성공적으로 연결되었습니다!');
});

// ---------------------------------------------------
// 4. API 만들기 (프론트엔드가 요청할 주소들)
// ---------------------------------------------------

/**
 * [회원가입 API]
 * 주소: http://localhost:3000/signup
 */
app.post('/signup', async (req, res) => {
    const { username, password, nickname } = req.body;
    console.log('회원가입 요청 받음:', username, nickname);

    if (!username || !password || !nickname) {
        return res.status(400).json({ success: false, message: '모든 항목을 입력해주세요.' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const query = 'INSERT INTO users (username, password_hash, nickname) VALUES (?, ?, ?)';
        
        connection.query(query, [username, hashedPassword, nickname], (err, result) => {
            if (err) {
                console.error('DB 저장 실패:', err);
                return res.status(400).json({ success: false, message: '아이디 또는 닉네임이 중복됩니다.' });
            }
            console.log('회원가입 성공:', username);
            res.status(201).json({ success: true, message: '회원가입 성공!' });
        });
    } catch (error) {
        console.error('암호화 또는 서버 오류:', error);
        res.status(500).json({ success: false, message: '서버 오류가 발생했습니다.' });
    }
});

/**
 * [로그인 API]
 * 주소: http://localhost:3000/login
 */
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    console.log('로그인 요청 받음:', username);

    const query = 'SELECT * FROM users WHERE username = ?';
    connection.query(query, [username], async (err, results) => {
        if (err) {
            console.error('DB 조회 실패:', err);
            return res.status(500).json({ success: false, message: '서버 오류' });
        }

        if (results.length === 0) {
            console.log('로그인 실패: 해당 아이디 없음');
            return res.status(401).json({ success: false, message: '아이디 또는 비밀번호가 틀립니다.' });
        }

        const user = results[0];
        const isPasswordMatch = await bcrypt.compare(password, user.password_hash);

        if (isPasswordMatch) {
            // ...
            res.status(200).json({ 
                success: true, 
                message: '로그인 성공!', 
                nickname: user.nickname,
                userId: user.id  // 👈 이 코드가 있어야 JS가 data.userId를 받을 수 있습니다.
            });
        } else {
            console.log('로그인 실패: 비밀번호 불일치');
            res.status(401).json({ success: false, message: '아이디 또는 비밀번호가 틀립니다.' });
        }
    });
});

/**
 * [점수 저장 API]
 * 주소: http://localhost:3000/submit-score
 */
app.post('/submit-score', (req, res) => {
    const { userId, score } = req.body;
    console.log('점수 저장 요청 받음:', '유저ID:', userId, '점수:', score);

    const query = 'INSERT INTO scores (user_id, score) VALUES (?, ?)';
    
    connection.query(query, [userId, score], (err, result) => {
        if (err) {
            console.error('DB 점수 저장 실패:', err);
            return res.status(500).json({ success: false, message: '서버 오류' });
        }
        console.log('점수 저장 성공:', result.insertId);
        res.status(201).json({ success: true, message: '점수가 성공적으로 등록되었습니다.' });
    });
});

/**
 * [랭킹 조회 API]
 * 주소: http://localhost:3000/ranking
 */
app.get('/ranking', (req, res) => {
    console.log('랭킹 조회 요청 받음');

    const query = `
        SELECT u.nickname, s.score 
        FROM scores s
        JOIN users u ON s.user_id = u.id
        ORDER BY s.score DESC 
        LIMIT 10;
    `;

    connection.query(query, (err, results) => {
        if (err) {
            console.error('DB 랭킹 조회 실패:', err);
            return res.status(500).json({ success: false, message: '서버 오류' });
        }
        console.log('랭킹 데이터 전송:', results.length, '개');
        res.status(200).json({ success: true, ranking: results });
    });
});

/**
 * [게시판 API 1: 글쓰기]
 * 주소: http://localhost:3000/board/write
 */
app.post('/board/write', (req, res) => {
    const { title, content, userId } = req.body;
    console.log('게시글 작성 요청 받음:', userId);
    
    connection.query('SELECT nickname FROM users WHERE id = ?', [userId], (err, results) => {
        if (err || results.length === 0) {
            return res.status(401).json({ success: false, message: '유효하지 않은 사용자입니다.' });
        }
        
        const authorNickname = results[0].nickname;

        const query = 'INSERT INTO board_posts (title, content, user_id, author_nickname) VALUES (?, ?, ?, ?)';
        connection.query(query, [title, content, userId, authorNickname], (err, result) => {
            if (err) {
                console.error('DB 게시글 저장 실패:', err);
                return res.status(500).json({ success: false, message: '서버 오류' });
            }
            res.status(201).json({ success: true, message: '게시글이 성공적으로 등록되었습니다.' });
        });
    });
});

/**
 * [게시판 API 2: 글 목록보기]
 * 주소: http://localhost:3000/board
 */
app.get('/board', (req, res) => {
    console.log('게시글 목록 요청 받음');
    const query = 'SELECT id, title, author_nickname, created_at, user_id FROM board_posts ORDER BY id DESC';
    connection.query(query, (err, results) => {
        if (err) {
            console.error('DB 게시글 목록 조회 실패:', err);
            return res.status(500).json({ success: false, message: '서버 오류' });
        }
        res.status(200).json({ success: true, posts: results });
    });
});

/**
 * [게시판 API 3: 글 수정하기]
 * 주소: http://localhost:3000/board/edit/:id
 */
app.put('/board/edit/:id', (req, res) => {
    const postId = req.params.id;
    const { title, content, userId } = req.body;
    console.log('게시글 수정 요청 받음:', postId, 'by', userId);

    const query = 'UPDATE board_posts SET title = ?, content = ? WHERE id = ? AND user_id = ?';
    
    connection.query(query, [title, content, postId, userId], (err, result) => {
        if (err) {
            console.error('DB 게시글 수정 실패:', err);
            return res.status(500).json({ success: false, message: '서버 오류' });
        }
        
        if (result.affectedRows === 0) {
            return res.status(403).json({ success: false, message: '글을 수정할 권한이 없습니다.' });
        }
        
        res.status(200).json({ success: true, message: '게시글이 수정되었습니다.' });
    });
});

/**
 * [게시판 API 4: 글 삭제하기]
 * 주소: http://localhost:3000/board/delete/:id
 */
app.delete('/board/delete/:id', (req, res) => {
    const postId = req.params.id;
    const { userId } = req.body; // (보안) 삭제를 요청한 유저 ID
    console.log('게시글 삭제 요청 받음:', postId, 'by', userId);

    const query = 'DELETE FROM board_posts WHERE id = ? AND user_id = ?';
    
    connection.query(query, [postId, userId], (err, result) => {
        if (err) {
            console.error('DB 게시글 삭제 실패:', err);
            return res.status(500).json({ success: false, message: '서버 오류' });
        }
        if (result.affectedRows === 0) {
            return res.status(403).json({ success: false, message: '글을 삭제할 권한이 없습니다.' });
        }
        res.status(200).json({ success: true, message: '게시글이 삭제되었습니다.' });
    });
});


// 5. 서버 실행 (파일의 맨 마지막)
app.listen(port, () => {
    console.log(`🚀 백엔드 서버가 http://localhost:${port} 에서 실행 중입니다.`);
    console.log('(서버를 중지하려면 터미널에서 Ctrl+C 를 누르세요)');
});