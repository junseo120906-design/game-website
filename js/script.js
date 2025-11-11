/**
 * js/script.js
 * 모든 페이지 공통 스크립트 (단일 DOMContentLoaded 리스너)
 */

document.addEventListener('DOMContentLoaded', () => {
  /* ========== [1] 회원가입 ========== */
  const signupForm = document.getElementById('signup-form');
  if (signupForm) {
    const signupMessage = document.getElementById('signup-message');
    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('signup-username').value;
      const password = document.getElementById('signup-password').value;
      const nickname = document.getElementById('signup-nickname').value;
      try {
        const res = await fetch('http://localhost:3000/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password, nickname }),
        });
        const data = await res.json();
        if (data.success) {
          signupMessage.textContent = data.message + ' (3초 후 로그인 페이지로 이동)';
          signupMessage.style.color = 'green';
          setTimeout(() => (window.location.href = 'login.html'), 3000);
        } else {
          signupMessage.textContent = data.message;
          signupMessage.style.color = 'red';
        }
      } catch (err) {
        console.error('회원가입 요청 실패:', err);
        signupMessage.textContent = '서버 통신에 실패했습니다.';
        signupMessage.style.color = 'red';
      }
    });
  }

  /* ========== [2] 로그인 ========== */
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    const loginMessage = document.getElementById('login-message');
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('login-username').value;
      const password = document.getElementById('login-password').value;
      try {
        const res = await fetch('http://localhost:3000/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
        });
        const data = await res.json();
        if (data.success) {
          loginMessage.textContent = `${data.nickname}님, ${data.message}`;
          loginMessage.style.color = 'blue';
          localStorage.setItem('userNickname', data.nickname);
          localStorage.setItem('userId', data.userId);
          setTimeout(() => (window.location.href = 'index.html'), 2000);
        } else {
          loginMessage.textContent = data.message;
          loginMessage.style.color = 'red';
        }
      } catch (err) {
        console.error('로그인 요청 실패:', err);
        loginMessage.textContent = '서버 통신에 실패했습니다.';
        loginMessage.style.color = 'red';
      }
    });
  }

  /* ========== [3] 랭킹 ========== */
  async function loadRanking() {
    const list = document.querySelector('.leaderboard-list');
    if (!list) return;
    list.innerHTML = '<div class="loading">랭킹을 불러오는 중...</div>';
    try {
      const res = await fetch('http://localhost:3000/ranking');
      const data = await res.json();
      if (!data.success) {
        list.innerHTML = `<div>랭킹 로드 실패: ${data.message}</div>`;
        return;
      }
      list.innerHTML = '';
      if (data.ranking.length === 0) {
        list.innerHTML = '<div>아직 랭킹 데이터가 없습니다.</div>';
        return;
      }
      const header = document.createElement('div');
      header.className = 'leaderboard-row header';
      header.innerHTML = `<span>순위</span><span>닉네임</span><span>점수</span>`;
      list.appendChild(header);
      data.ranking.forEach((entry, i) => {
        const row = document.createElement('div');
        row.className = 'leaderboard-row';
        row.innerHTML = `<span>${i + 1}</span><span>${entry.nickname}</span><span>${entry.score}</span>`;
        list.appendChild(row);
      });
    } catch (err) {
      console.error('랭킹 요청 실패:', err);
      list.innerHTML = '<div>서버 통신에 실패했습니다.</div>';
    }
  }

  /* ========== [4] 페이지 모드(#ranking) ========== */
  function applyModeFromHash() {
    const isIndex = document.body.classList.contains('mode-home') ||
                    document.body.classList.contains('mode-ranking');
    if (!isIndex) return;
    if (location.hash === '#ranking') {
      document.body.classList.remove('mode-home');
      document.body.classList.add('mode-ranking');
      loadRanking();
    } else {
      document.body.classList.remove('mode-ranking');
      document.body.classList.add('mode-home');
    }
  }
  window.addEventListener('hashchange', applyModeFromHash);

  /* ========== [5] 문의 폼 ========== */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    const result = document.getElementById('contact-message-result');
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('contact-name').value;
      const email = document.getElementById('contact-email').value;
      const subject = document.getElementById('contact-subject').value;
      const message = document.getElementById('contact-message').value;
      try {
        const res = await fetch('http://localhost:3000/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, subject, message }),
        });
        const data = await res.json();
        if (data.success) {
          result.textContent = data.message;
          result.style.color = 'green';
          contactForm.reset();
        } else {
          result.textContent = data.message;
          result.style.color = 'red';
        }
      } catch (err) {
        console.error('문의 접수 요청 실패:', err);
        result.textContent = '서버 통신에 실패했습니다.';
        result.style.color = 'red';
      }
    });
  }

  /* ========== [6] 게시판 목록 ========== */
  const boardList = document.getElementById('board-post-list');
  if (boardList) {
    (async () => {
      try {
        const res = await fetch('http://localhost:3000/board');
        const data = await res.json();
        if (!data.success) {
          boardList.innerHTML = '<div>게시글을 불러오는 데 실패했습니다.</div>';
          return;
        }
        if (data.posts.length === 0) {
          boardList.innerHTML = '<div style="text-align:center;padding:50px;">첫 번째 게시글을 작성해보세요!</div>';
          return;
        }
        boardList.innerHTML = '';
        data.posts.forEach((post) => {
          const a = document.createElement('a');
          a.className = 'post-item';
          a.href = `post-detail.html?id=${post.id}`;
          a.addEventListener('click', (ev) => {
            ev.preventDefault();
            localStorage.setItem('currentPostDetail', JSON.stringify(post));
            window.location.href = a.href;
          });
          a.innerHTML = `<span class="post-title">${post.title}</span>
                         <span class="post-meta">${post.author_nickname} (${new Date(post.created_at).toLocaleDateString()})</span>`;
          boardList.appendChild(a);
        });
      } catch (err) {
        console.error('게시판 목록 로드 실패:', err);
        boardList.innerHTML = '<div>서버 통신에 실패했습니다. (백엔드 서버를 켜셨나요?)</div>';
      }
    })();
  }

  /* ========== [7] 게시판 글쓰기 ========== */
  const writePostForm = document.getElementById('write-post-form');
  if (writePostForm) {
    const writeMsg = document.getElementById('write-post-message');
    writePostForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const userId = localStorage.getItem('userId');
      if (!userId) {
        writeMsg.textContent = '글을 작성하려면 먼저 로그인해야 합니다.';
        writeMsg.style.color = 'red';
        setTimeout(() => (window.location.href = 'login.html'), 2000);
        return;
      }
      const title = document.getElementById('post-title').value;
      const content = document.getElementById('post-content').value;
      try {
        const res = await fetch('http://localhost:3000/board/write', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, content, userId }),
        });
        const data = await res.json();
        if (data.success) {
          writeMsg.textContent = data.message + ' (3초 후 게시판 목록으로 이동)';
          writeMsg.style.color = 'green';
          setTimeout(() => (window.location.href = 'board.html'), 3000);
        } else {
          writeMsg.textContent = data.message;
          writeMsg.style.color = 'red';
        }
      } catch (err) {
        console.error('게시글 등록 요청 실패:', err);
        writeMsg.textContent = '서버 통신에 실패했습니다.';
        writeMsg.style.color = 'red';
      }
    });
  }

  /* ========== [8] 공통 UI(로그인 표시/모드/플레이 버튼) ========== */
  const userNickname = localStorage.getItem('userNickname');
  const userId = localStorage.getItem('userId');
  const loggedOutMenu = document.getElementById('logged-out-menu');
  const loggedInMenu  = document.getElementById('logged-in-menu');
  if (userNickname && userId) {
    const nicknameDisplay = document.getElementById('user-nickname-display');
    if (nicknameDisplay) nicknameDisplay.textContent = `${userNickname}님`;
    if (loggedOutMenu) loggedOutMenu.style.display = 'none';
    if (loggedInMenu)  loggedInMenu.style.display  = 'flex';
  } else {
    if (loggedOutMenu) loggedOutMenu.style.display = 'flex';
    if (loggedInMenu)  loggedInMenu.style.display  = 'none';
  }

  const logoutButton = document.getElementById('logout-button');
  if (logoutButton) {
    logoutButton.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('userNickname');
      localStorage.removeItem('userId');
      alert('로그아웃 되었습니다.');
      window.location.href = 'index.html';
    });
  }

  applyModeFromHash();

  const goToPlayButton = document.getElementById('go-to-play-button');
  if (goToPlayButton) {
    goToPlayButton.addEventListener('click', () => (window.location.href = 'playnow.html'));
  }

  /* ========== [9] 떠다니는 쓰레기봉투 애니메이션 ========== */
  const hero = document.querySelector('.hero');              // CSS: .hero { position: relative; overflow: hidden; }
  if (hero && document.body.classList.contains('mode-home')) {
    const BAG_SRC   = 'image/trash.png'; // 경로 확인!
    const BAG_COUNT = 10;
    const MIN_SPEED = 10; // s
    const MAX_SPEED = 24; // s
    const rand   = (min, max) => Math.random() * (max - min) + min;
    const choice = (arr) => arr[(Math.random() * arr.length) | 0];

    function launch(el) {
      const vw = window.innerWidth;
      const vh = hero.clientHeight || window.innerHeight;
      const dir   = choice(['L2R', 'R2L']);
      const y     = Math.max(40, Math.min(vh - 160, rand(40, vh - 160)));
      const speed = rand(MIN_SPEED, MAX_SPEED);
      const delay = rand(0, 4);
      const scale = Number(el.dataset.scale) || 1;
      const buffer = 120;
      const startX = dir === 'L2R' ? -buffer : vw + buffer;
      const endX   = dir === 'L2R' ? vw + buffer : -buffer;
      const tilt   = dir === 'L2R' ? rand(-6, -2) : rand(2, 6);

      // transition 초기화 후 다음 프레임에 실행
      el.style.transition = 'none';
      el.style.top  = `${y}px`;
      el.style.left = `0px`;
      el.style.transform = `translate3d(${startX}px,0,0) scale(${scale}) rotate(${tilt}deg)`;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.style.transition = `transform ${speed}s linear ${delay}s`;
          el.style.transform  = `translate3d(${endX}px,0,0) scale(${scale}) rotate(${tilt}deg)`;
        });
      });

      const onEnd = () => {
        el.removeEventListener('transitionend', onEnd);
        launch(el);
      };
      el.addEventListener('transitionend', onEnd, { once: true });
    }

    // 봉투 생성 후 이미지 로드 보장
    const bags = [];
    for (let i = 0; i < BAG_COUNT; i++) {
      const img = new Image();
      img.className = 'trash';
      img.src = BAG_SRC;
      img.dataset.scale = String(rand(0.8, 1.3));
      img.style.position = 'absolute';
      img.style.willChange = 'transform';
      hero.appendChild(img);
      bags.push(img);
    }

    // 모든 이미지가 로드(decode)되면 순차적으로 시작
    Promise.all(
      bags.map(b =>
        b.decode?.().catch(() => {
          // 일부 브라우저는 decode 미지원 → onload/onerror로 대체
          return new Promise((resolve) => {
            if (b.complete) return resolve();
            b.onload = b.onerror = () => resolve();
          });
        })
      )
    ).then(() => {
      bags.forEach((el, i) => setTimeout(() => launch(el), i * 300));
    });

    // 리사이즈 시 경로 재보정
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        bags.forEach((el) => {
          el.style.transition = 'none';
          launch(el);
        });
      }, 200);
    });
  }
});
