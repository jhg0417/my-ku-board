// DOMContentLoaded 이벤트는 HTML 문서가 완전히 로드되고 파싱되었을 때 발생합니다.
document.addEventListener('DOMContentLoaded', () => {

    // --- DOM 요소 가져오기 ---
    const postTitleInput = document.getElementById('post-title');
    const postContentInput = document.getElementById('post-content');
    const savePostButton = document.getElementById('save-post');
    const postsContainer = document.getElementById('posts-container');
    const detailViewContainer = document.getElementById('detail-view-container');
    const noPostSelectedMessage = document.getElementById('no-post-selected');
    const detailTitle = document.getElementById('detail-title');
    const detailContent = document.getElementById('detail-content');
    const detailDate = document.getElementById('detail-date');
    const detailId = document.getElementById('detail-id');
    const closeDetailButton = document.getElementById('close-detail');
    const postCountElement = document.getElementById('post-count');
    const searchInput = document.getElementById('search-input');
    
    // --- 방문자 카운터 요소 (새로 추가) ---
    const visitCountElement = document.getElementById('visit-count');

    // --- 상태 관리 변수 ---
    let isEditMode = false;
    let postToEditId = null;
    
    // --- 방문자 수 카운트 로직 (새로 추가) ---
    const updateVisitCount = () => {
        // 'visitCount' 키로 로컬 스토리지에서 값을 가져옵니다.
        let count = localStorage.getItem('visitCount');
        
        // 값이 없으면(첫 방문) 1로 초기화하고, 있으면 1을 더합니다.
        // parseInt를 사용하여 문자열을 숫자로 변환합니다.
        count = count ? parseInt(count) + 1 : 1;
        
        // 증가된 카운트를 다시 로컬 스토리지에 저장합니다.
        localStorage.setItem('visitCount', count);
        
        // 화면의 방문자 수 요소를 업데이트합니다.
        visitCountElement.textContent = `방문: ${count}`;
    };


    // --- 함수 정의 ---
    const loadPosts = () => {
        const postsJson = localStorage.getItem('posts');
        return postsJson ? JSON.parse(postsJson) : [];
    };

    const savePosts = (posts) => {
        const postsJson = JSON.stringify(posts);
        localStorage.setItem('posts', postsJson);
    };

    const displayPosts = () => {
        const allPosts = loadPosts();
        const searchTerm = searchInput.value.toLowerCase();

        const filteredPosts = searchTerm
            ? allPosts.filter(post => post.title.toLowerCase().includes(searchTerm))
            : allPosts;
        
        postsContainer.innerHTML = '';
        filteredPosts.slice().reverse().forEach(post => {
            const postElement = document.createElement('div');
            postElement.classList.add('post-item');
            
            postElement.innerHTML = `
                <h3>${post.title}</h3>
                <p>${post.content.substring(0, 100)}...</p>
                <small>작성일: ${post.date}</small>
                <div>
                    <button class="view-post-btn" data-id="${post.id}">보기</button>
                    <button class="edit-post-btn" data-id="${post.id}">수정</button>
                    <button class="delete-post-btn" data-id="${post.id}">삭제</button>
                </div>
            `;
            postsContainer.appendChild(postElement);
        });

        postCountElement.textContent = `총 글 개수: ${allPosts.length}개`;
    };
    
    const activateEditMode = (post) => {
        isEditMode = true;
        postToEditId = post.id;
        postTitleInput.value = post.title;
        postContentInput.value = post.content;
        savePostButton.textContent = '수정 완료';
        window.scrollTo(0, 0);
        postTitleInput.focus();
    };

    const resetMode = () => {
        isEditMode = false;
        postToEditId = null;
        postTitleInput.value = '';
        postContentInput.value = '';
        savePostButton.textContent = '저장';
    };

    const closeDetailView = () => {
        detailViewContainer.style.display = 'none';
        noPostSelectedMessage.style.display = 'block';
    };

    // --- 이벤트 리스너 설정 ---
    savePostButton.addEventListener('click', () => {
        const title = postTitleInput.value.trim();
        const content = postContentInput.value.trim();

        if (title === '' || content === '') {
            alert('제목과 내용을 모두 입력해주세요.');
            return;
        }

        let posts = loadPosts();

        if (isEditMode) {
            posts = posts.map(post => post.id === postToEditId ? { ...post, title, content } : post);
        } else {
            posts.push({ id: Date.now(), title, content, date: new Date().toLocaleString() });
        }

        savePosts(posts);
        resetMode();
        displayPosts();
    });

    searchInput.addEventListener('input', displayPosts);

    postsContainer.addEventListener('click', (event) => {
        const target = event.target;
        const id = target.getAttribute('data-id');
        if (!id) return;

        const postId = parseInt(id);
        let posts = loadPosts();
        const post = posts.find(p => p.id === postId);

        if (target.classList.contains('view-post-btn')) {
            if (post) {
                detailTitle.textContent = post.title;
                detailContent.textContent = post.content;
                detailDate.textContent = `작성일: ${post.date}`;
                detailId.textContent = `글 번호: ${post.id}`;
                detailViewContainer.style.display = 'block';
                noPostSelectedMessage.style.display = 'none';
            }
        } else if (target.classList.contains('edit-post-btn')) {
            if (post) activateEditMode(post);
        } else if (target.classList.contains('delete-post-btn')) {
            if (confirm(`'${post.title}' 글을 정말로 삭제하시겠습니까?`)) {
                const updatedPosts = posts.filter(p => p.id !== postId);
                savePosts(updatedPosts);
                displayPosts();
                if (detailViewContainer.style.display === 'block' && parseInt(detailId.textContent.split(': ')[1]) === postId) {
                    closeDetailView();
                }
            }
        }
    });

    closeDetailButton.addEventListener('click', closeDetailView);

    // --- 초기화 ---
    updateVisitCount(); // 페이지 로드 시 방문자 수 업데이트 함수 호출
    displayPosts();
    closeDetailView();
});