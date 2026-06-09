/**
 * AI SOCIAL WRITER - Core Application Logic
 * Author: Antigravity Agent
 */

document.addEventListener('DOMContentLoaded', () => {
    // ==========================================================================
    // STATE MANAGEMENT
    // ==========================================================================
    const state = {
        activePlatform: 'facebook',
        activePlatformColor: '#1877F2',
        goals: ['Tăng tương tác (Engagement)'],
        tones: ['Hài hước, dí dỏm'],
        history: [],
        apiProvider: 'gemini',
        apiKeys: {
            gemini: '',
            openai: ''
        },
        apiModels: {
            gemini: 'gemini-2.5-flash',
            openai: 'gpt-4o-mini'
        },
        currentOutput: '',
        isGenerating: false
    };

    // Platform Specific Tips & Defaults
    const platformConfig = {
        facebook: {
            name: 'Facebook Post',
            icon: 'fa-brands fa-facebook',
            color: '#1877F2',
            tips: 'Dưới 3000 ký tự. Ưu tiên 3 dòng đầu cực kỳ thu hút vì Facebook sẽ ẩn phần sau. Định dạng giãn dòng rộng rãi, chèn emoji tăng tính trực quan. Khuyến khích chèn CTA cuối bài viết.',
            defaultHashtags: '#kinhdoanh #marketing #socialmedia'
        },
        instagram: {
            name: 'Instagram Post',
            icon: 'fa-brands fa-instagram',
            color: '#E1306C',
            tips: 'Caption giới hạn 2200 ký tự. 1-2 dòng đầu cực kỳ quan trọng (Visual Hook). Thêm khoảng cách dòng sạch sẽ. Đặt hashtag xuống cuối bài viết (10-30 hashtag). Kèm CTA kéo sang trái hoặc lưu bài.',
            defaultHashtags: '#instadaily #photooftheday #vietnam'
        },
        tiktok: {
            name: 'TikTok Video Caption / Script',
            icon: 'fa-brands fa-tiktok',
            color: '#000000',
            tips: 'Caption ngắn dưới 150 ký tự kèm hashtag hot trend. Nếu viết Kịch bản (Script): Hook trong 3s đầu, giữ chân người xem bằng xung đột/tò mò, kết thúc bằng CTA follow/comment.',
            defaultHashtags: '#tiktokvietnam #xuhuong #trending'
        },
        linkedin: {
            name: 'LinkedIn Professional Post',
            icon: 'fa-brands fa-linkedin',
            color: '#0A66C2',
            tips: 'Giọng điệu chuyên nghiệp, chia sẻ kiến thức sâu (Insightful). Cấu trúc: Hook thực tế -> Câu chuyện/Case study -> Đúc rút bài học (Bullet points) -> Câu hỏi tương tác ở cuối. Hạn chế dùng quá nhiều emoji (tối đa 3-5 cái).',
            defaultHashtags: '#linkedin #career #chiasenhancu'
        },
        x: {
            name: 'X (Twitter) Tweet',
            icon: 'fa-brands fa-x-twitter',
            color: '#262626',
            tips: 'Giới hạn nghiêm ngặt 280 ký tự. Viết cực kỳ ngắn gọn, sắc bén. Đi thẳng vào vấn đề hoặc sử dụng định dạng Thread (Chuỗi tweet nối tiếp 1/3, 2/3...) nếu bài viết dài.',
            defaultHashtags: '#xvietnam #news #tech'
        },
        ytshorts: {
            name: 'YouTube Shorts Script',
            icon: 'fa-brands fa-youtube',
            color: '#FF0000',
            tips: 'Viết kịch bản video dọc dưới 60 giây. Cực kỳ chú trọng Hook hình ảnh/lời nói ở 2 giây đầu tiên. Tiêu đề mô tả ngắn (dưới 100 từ) chứa từ khóa tìm kiếm cao.',
            defaultHashtags: '#shorts #youtube #viral'
        },
        threads: {
            name: 'Threads Conversation',
            icon: 'fa-solid fa-at',
            color: '#101010',
            tips: 'Đậm chất hội thoại cá nhân, tự nhiên, gần gũi như đang trò chuyện trực tiếp. Khuyến khích đặt câu hỏi bỏ ngỏ ở cuối bài viết để kích thích người dùng khác Reply tạo thảo luận.',
            defaultHashtags: '#threads #tamsu #cuocsong'
        }
    };

    // ==========================================================================
    // DOM ELEMENTS
    // ==========================================================================
    const form = document.getElementById('writer-form');
    const btnGenerate = document.getElementById('btn-generate');
    const btnCopyPrompt = document.getElementById('btn-copy-prompt');
    const btnOpenSettings = document.getElementById('btn-open-settings');
    const btnCloseSettings = document.getElementById('btn-close-settings');
    const btnCancelSettings = document.getElementById('btn-cancel-settings');
    const btnSaveSettings = document.getElementById('btn-save-settings');
    const settingsModal = document.getElementById('settings-modal');
    
    // API UI elements
    const selectApiProvider = document.getElementById('select-api-provider');
    const providerGeminiBox = document.getElementById('provider-gemini-box');
    const providerOpenaiBox = document.getElementById('provider-openai-box');
    const inputGeminiKey = document.getElementById('input-gemini-key');
    const inputOpenaiKey = document.getElementById('input-openai-key');
    const selectGeminiModel = document.getElementById('select-gemini-model');
    const selectOpenaiModel = document.getElementById('select-openai-model');

    // Output views elements
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const editorOutputContent = document.getElementById('editor-output-content');
    const btnEditText = document.getElementById('btn-edit-text');
    const btnCopyOutput = document.getElementById('btn-copy-output');
    const btnDownloadTxt = document.getElementById('btn-download-txt');
    const generationStatus = document.getElementById('generation-status');
    const terminalLogs = document.getElementById('simulated-terminal');
    const terminalText = document.getElementById('terminal-text');
    
    // Mockup elements
    const mockupCardContainer = document.getElementById('mockup-card-container');
    const mockupActivePlatformName = document.getElementById('mockup-active-platform-name');
    
    // History elements
    const historyItemsContainer = document.getElementById('history-items-container');
    const historyCount = document.getElementById('history-count');
    const searchHistoryInput = document.getElementById('search-history');
    const btnClearHistory = document.getElementById('btn-clear-history');
    const toastContainer = document.getElementById('toast-container');

    // ==========================================================================
    // INITIALIZATION
    // ==========================================================================
    function init() {
        loadSettings();
        loadHistory();
        updatePlatformUI('facebook');
        setupEventListeners();
    }

    // ==========================================================================
    // EVENT LISTENERS
    // ==========================================================================
    function setupEventListeners() {
        // Role selectors radio cards
        const roleCards = document.querySelectorAll('.role-card');
        roleCards.forEach(card => {
            card.addEventListener('click', function() {
                roleCards.forEach(c => c.classList.remove('active'));
                this.classList.add('active');
                const radio = this.querySelector('input[type="radio"]');
                if (radio) radio.checked = true;
            });
        });

        // Platform Selectors
        const platformButtons = document.querySelectorAll('.btn-platform');
        platformButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                platformButtons.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                const platform = this.getAttribute('data-platform');
                updatePlatformUI(platform);
                
                // If there's already generated content, refresh mockup immediately
                if (state.currentOutput) {
                    renderMockup(state.currentOutput, platform);
                }
            });
        });

        // Goal Multi-select
        const goalBadges = document.querySelectorAll('#goal-selector .badge-choice');
        goalBadges.forEach(badge => {
            badge.addEventListener('click', function() {
                this.classList.toggle('active');
                const value = this.getAttribute('data-value');
                if (this.classList.contains('active')) {
                    if (!state.goals.includes(value)) state.goals.push(value);
                } else {
                    state.goals = state.goals.filter(g => g !== value);
                }
            });
        });

        // Tone Multi-select
        const toneBadges = document.querySelectorAll('#tone-selector .badge-choice');
        toneBadges.forEach(badge => {
            badge.addEventListener('click', function() {
                this.classList.toggle('active');
                const value = this.getAttribute('data-value');
                if (this.classList.contains('active')) {
                    if (!state.tones.includes(value)) state.tones.push(value);
                } else {
                    state.tones = state.tones.filter(t => t !== value);
                }
            });
        });

        // Tab Switching
        tabButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                tabButtons.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));
                
                this.classList.add('active');
                const tabId = this.getAttribute('data-tab');
                document.getElementById(tabId).classList.add('active');
            });
        });

        // Settings Modal Controls
        btnOpenSettings.addEventListener('click', openSettingsModal);
        btnCloseSettings.addEventListener('click', closeSettingsModal);
        btnCancelSettings.addEventListener('click', closeSettingsModal);
        btnSaveSettings.addEventListener('click', saveSettings);
        
        selectApiProvider.addEventListener('change', function() {
            const val = this.value;
            if (val === 'gemini') {
                providerGeminiBox.classList.remove('hidden');
                providerOpenaiBox.classList.add('hidden');
            } else {
                providerGeminiBox.classList.add('hidden');
                providerOpenaiBox.classList.remove('hidden');
            }
        });

        // Editor Action Buttons
        btnEditText.addEventListener('click', toggleEditMode);
        btnCopyOutput.addEventListener('click', copyOutputToClipboard);
        btnDownloadTxt.addEventListener('click', downloadOutputAsFile);

        // Form Submission (AI Generation)
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            generateContent();
        });

        // Copy Prompt Button
        btnCopyPrompt.addEventListener('click', copyPromptToClipboard);

        // History controls
        searchHistoryInput.addEventListener('input', filterHistory);
        btnClearHistory.addEventListener('click', clearHistory);
    }

    // ==========================================================================
    // UI UPDATES & UTILITIES
    // ==========================================================================
    function updatePlatformUI(platform) {
        state.activePlatform = platform;
        const config = platformConfig[platform];
        state.activePlatformColor = config.color;
        
        // Update tips
        const tipsText = document.getElementById('tips-text');
        const tipsHeader = document.querySelector('.tips-header span');
        tipsHeader.textContent = `Gợi ý đặc thù nền tảng (${config.name})`;
        tipsText.textContent = config.tips;
        
        // Update default hashtags if field is empty or default
        const hashtagInput = document.getElementById('input-hashtag');
        if (hashtagInput.value === '' || hashtagInput.value.startsWith('#tienganh')) {
            hashtagInput.value = config.defaultHashtags;
        }

        // Switch active tab indicator color
        const activeTab = document.querySelector('.tab-btn.active');
        if (activeTab) {
            activeTab.style.color = config.color;
            activeTab.style.borderBottomColor = config.color;
        }

        // Change dynamic badge count text
        mockupActivePlatformName.textContent = config.name;

        // Render current mockup placeholder
        if (state.currentOutput) {
            renderMockup(state.currentOutput, platform);
        } else {
            renderMockupPlaceholder(platform);
        }
    }

    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let iconClass = 'fa-circle-check';
        if (type === 'error') iconClass = 'fa-circle-exclamation';
        if (type === 'warning') iconClass = 'fa-triangle-exclamation';
        if (type === 'info') iconClass = 'fa-circle-info';
        
        toast.innerHTML = `
            <i class="fa-solid ${iconClass}"></i>
            <span>${message}</span>
        `;
        toastContainer.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(10px)';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // ==========================================================================
    // API SETTINGS & STORAGE
    // ==========================================================================
    function openSettingsModal() {
        inputGeminiKey.value = state.apiKeys.gemini || '';
        inputOpenaiKey.value = state.apiKeys.openai || '';
        selectApiProvider.value = state.apiProvider;
        selectGeminiModel.value = state.apiModels.gemini;
        selectOpenaiModel.value = state.apiModels.openai;
        
        // Trigger change to set visibility
        selectApiProvider.dispatchEvent(new Event('change'));
        
        settingsModal.classList.add('active');
    }

    function closeSettingsModal() {
        settingsModal.classList.remove('active');
    }

    function saveSettings() {
        state.apiProvider = selectApiProvider.value;
        state.apiKeys.gemini = inputGeminiKey.value.trim();
        state.apiKeys.openai = inputOpenaiKey.value.trim();
        state.apiModels.gemini = selectGeminiModel.value;
        state.apiModels.openai = selectOpenaiModel.value;

        localStorage.setItem('social_writer_settings', JSON.stringify({
            apiProvider: state.apiProvider,
            apiKeys: state.apiKeys,
            apiModels: state.apiModels
        }));

        showToast('Cấu hình API đã được lưu thành công!', 'success');
        closeSettingsModal();
    }

    function loadSettings() {
        const saved = localStorage.getItem('social_writer_settings');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                state.apiProvider = parsed.apiProvider || 'gemini';
                state.apiKeys = parsed.apiKeys || { gemini: '', openai: '' };
                state.apiModels = parsed.apiModels || { gemini: 'gemini-2.5-flash', openai: 'gpt-4o-mini' };
            } catch (e) {
                console.error('Error loading settings', e);
            }
        }
    }

    // ==========================================================================
    // PROMPT GENERATOR
    // ==========================================================================
    function getFormData() {
        const role = document.querySelector('input[name="role"]:checked')?.value || 'Social Copywriter';
        const platform = platformConfig[state.activePlatform].name;
        const goals = state.goals.length > 0 ? state.goals.join(', ') : 'Tăng tương tác';
        const format = document.getElementById('input-format-type').value;
        const qty = document.getElementById('input-quantity').value || 1;
        const length = document.querySelector('input[name="caption-length"]:checked')?.value || 'Vừa';
        const product = document.getElementById('input-product').value.trim();
        const painpoint = document.getElementById('input-painpoint').value.trim();
        const tones = state.tones.length > 0 ? state.tones.join(', ') : 'Hài hước';
        const hook = document.getElementById('input-hook').value;
        const cta = document.getElementById('input-cta').value;
        const hashtags = document.getElementById('input-hashtag').value.trim();
        const occasion = document.getElementById('input-occasion').value.trim();
        const emotion = document.getElementById('input-emotion').value;
        const special = document.getElementById('input-special').value.trim();
        const reference = document.getElementById('input-reference').value.trim();

        return {
            role, platform, goals, format, qty, length, product, 
            painpoint, tones, hook, cta, hashtags, occasion, emotion, special, reference
        };
    }

    function buildPrompt(data) {
        return `Bạn là một chuyên gia nội dung số xuất sắc, đóng vai trò là một **${data.role}** chuyên nghiệp. 
Nhiệm vụ của bạn là viết nội dung mạng xã hội dựa trên các thông số chi tiết dưới đây. 

### THÔNG TIN CẤU HÌNH BÀI VIẾT:
1. **Nền tảng đăng bài:** ${data.platform}
2. **Mục tiêu chiến dịch:** ${data.goals}
3. **Định dạng & Số lượng:** ${data.format} | Số lượng cần viết: ${data.qty} bài viết khác nhau hoàn toàn | Độ dài yêu cầu: ${data.length}
4. **Sản phẩm / Ngành hàng:** 
${data.product || 'Chưa cung cấp cụ thể (Hãy viết nội dung mẫu đa dụng dựa trên các thông tin khác)'}
5. **Khách hàng mục tiêu & Pain point (Insight):**
${data.painpoint || 'Khách hàng quan tâm tới sản phẩm chất lượng cao, mong muốn giải pháp nhanh chóng'}
6. **Giọng điệu truyền tải (Tone & Mood):** ${data.tones}
7. **Cấu trúc kỹ thuật:**
   - Kiểu mở đầu (Hook): ${data.hook}
   - Lời kêu gọi hành động (CTA) cuối bài: ${data.cta}
   - Danh sách Hashtag cần dùng: ${data.hashtags || 'Tự động đề xuất'}
8. **Bối cảnh & Cảm xúc:**
   - Dịp/Sự kiện: ${data.occasion || 'Thông thường'}
   - Cảm xúc muốn khơi gợi ở người đọc: ${data.emotion}
   - Yêu cầu đặc biệt khác: ${data.special || 'Không có'}
9. **Tài liệu/Phong cách tham khảo:** 
${data.reference ? `Hãy tham khảo phong cách hoặc liên kết sau để mô phỏng nhịp điệu bài viết: ${data.reference}` : 'Tự do sáng tạo theo chuẩn copywriting hiện đại.'}

### YÊU CẦU ĐẦU RA (OUTPUT INSTRUCTIONS):
- Viết bằng ngôn ngữ: Tiếng Việt.
- Bố cục bài viết sạch sẽ, dễ đọc trên thiết bị di động, sử dụng các ký tự xuống dòng thông minh và emoji một cách tinh tế phù hợp với giọng điệu đã chọn.
- Phải thiết lập phần mở đầu (Hook) thật mạnh mẽ theo đúng kiểu yêu cầu: "${data.hook}".
- Đưa Pain point/Insight khách hàng vào bài viết và định vị sản phẩm như là giải pháp giải quyết triệt để nỗi đau đó.
- Kết thúc bài viết bằng CTA cụ thể: "${data.cta}".
- Nếu số lượng yêu cầu là từ 2 bài trở lên, hãy phân tách rõ ràng thành: **BÀI VIẾT 1**, **BÀI VIẾT 2**,... Mỗi bài tiếp cận theo một góc nhìn khác nhau (ví dụ: Bài 1 tập trung giải quyết nỗi đau trực tiếp, Bài 2 kể câu chuyện trải nghiệm, Bài 3 đưa ra mẹo hữu ích kèm khéo léo giới thiệu sản phẩm).
- Chỉ phản hồi phần nội dung bài viết hoàn chỉnh, không kèm theo các lời giải thích thừa của AI.`;
    }

    function copyPromptToClipboard() {
        const data = getFormData();
        const promptText = buildPrompt(data);
        
        navigator.clipboard.writeText(promptText)
            .then(() => {
                showToast('Đã sao chép Prompt thành công! Bạn có thể dán vào ChatGPT hoặc Gemini web.', 'success');
            })
            .catch(err => {
                console.error('Lỗi sao chép prompt', err);
                showToast('Không thể tự động sao chép. Vui lòng thử lại.', 'error');
            });
    }

    // ==========================================================================
    // AI CONTENT GENERATION SERVICE
    // ==========================================================================
    async function generateContent() {
        if (state.isGenerating) return;
        
        const provider = state.apiProvider;
        const apiKey = state.apiKeys[provider];

        if (!apiKey) {
            showToast('Chưa cấu hình API Key. Đang tự động sao chép Prompt để bạn dán thủ công.', 'warning');
            copyPromptToClipboard();
            openSettingsModal();
            return;
        }

        state.isGenerating = true;
        btnGenerate.disabled = true;
        btnGenerate.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Đang viết bài...`;
        
        // Show terminal logs
        terminalLogs.classList.remove('hidden');
        terminalText.innerHTML = '';
        editorOutputContent.classList.add('hidden');
        
        // Set tab to "Editor" to view logs
        document.querySelector('.tab-btn[data-tab="tab-editor"]').click();
        
        // Update indicator
        generationStatus.innerHTML = `<span class="status-dot yellow"></span> Đang tạo bài viết...`;

        try {
            const data = getFormData();
            const prompt = buildPrompt(data);
            
            // Step-by-step simulated logging
            await appendLogLine('🚀 Khởi động Social Copywriting AI Engine v1.0...', 'success');
            await sleep(400);
            await appendLogLine(`🔍 Đang phân tích Persona: [${data.role}]`, 'info');
            await sleep(300);
            await appendLogLine(`📱 Định dạng tối ưu cho: [${data.platform}]`, 'info');
            await sleep(400);
            await appendLogLine(`🎯 Mục tiêu chiến dịch: [${data.goals}]`, 'info');
            await sleep(300);
            await appendLogLine(`🧠 Nhận diện khách hàng mục tiêu & giải quyết nỗi đau (Pain points)...`, 'info');
            await sleep(500);
            await appendLogLine(`✍️ Định hình Hook: [${data.hook}] & CTA: [${data.cta}]`, 'info');
            await sleep(300);
            await appendLogLine(`📡 Gửi yêu cầu sinh nội dung qua cổng [${provider.toUpperCase()} - ${state.apiModels[provider]}]...`, 'accent');
            
            let resultText = '';

            if (provider === 'gemini') {
                resultText = await callGeminiAPI(prompt, apiKey, state.apiModels.gemini);
            } else {
                resultText = await callOpenaiAPI(prompt, apiKey, state.apiModels.openai);
            }

            await appendLogLine(`✅ Phản hồi AI nhận được thành công!`, 'success');
            await sleep(300);
            await appendLogLine(`✨ Đang tối ưu hóa định dạng hiển thị & phân tách Emoji...`, 'success');
            await sleep(400);
            
            // Format result text (e.g. replace bold markers for HTML output if needed, but let's keep it pre-wrap formatted)
            state.currentOutput = resultText;
            
            // Display output
            editorOutputContent.textContent = resultText;
            editorOutputContent.classList.remove('hidden');
            terminalLogs.classList.add('hidden');
            
            generationStatus.innerHTML = `<span class="status-dot green"></span> Hoàn thành`;
            showToast('Tạo bài viết bằng AI thành công!', 'success');
            
            // Render Live Mockup with new content
            renderMockup(resultText, state.activePlatform);
            
            // Save to history
            saveToHistory({
                id: Date.now(),
                platform: state.activePlatform,
                content: resultText,
                product: data.product || 'Sản phẩm không tên',
                date: new Date().toLocaleString('vi-VN')
            });

        } catch (error) {
            console.error('AI Generation Error:', error);
            await appendLogLine(`❌ LỖI: ${error.message}`, 'error');
            generationStatus.innerHTML = `<span class="status-dot red"></span> Lỗi kết nối`;
            showToast(`Lỗi tạo bài viết: ${error.message}`, 'error');
            
            // Keep terminal visible to read error, but don't output to text
            editorOutputContent.classList.remove('hidden');
        } finally {
            state.isGenerating = false;
            btnGenerate.disabled = false;
            btnGenerate.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i> AI Viết bài Ngay`;
        }
    }

    // ==========================================================================
    // API CALL IMPLEMENTATIONS
    // ==========================================================================
    async function callGeminiAPI(prompt, apiKey, model) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [
                    {
                        parts: [
                            {
                                text: prompt
                            }
                        ]
                    }
                ]
            })
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            const errMsg = errData.error?.message || `HTTP error! status: ${response.status}`;
            throw new Error(errMsg);
        }

        const resData = await response.json();
        const generatedText = resData.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (!generatedText) {
            throw new Error('Phản hồi từ Gemini API không chứa nội dung.');
        }

        return generatedText;
    }

    async function callOpenaiAPI(prompt, apiKey, model) {
        const url = `https://api.openai.com/v1/chat/completions`;
        
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: model,
                messages: [
                    {
                        role: 'user',
                        content: prompt
                    }
                ]
            })
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            const errMsg = errData.error?.message || `HTTP error! status: ${response.status}`;
            throw new Error(errMsg);
        }

        const resData = await response.json();
        const generatedText = resData.choices?.[0]?.message?.content;

        if (!generatedText) {
            throw new Error('Phản hồi từ OpenAI API không chứa nội dung.');
        }

        return generatedText;
    }

    // Logging helpers
    async function appendLogLine(text, type = 'info') {
        const div = document.createElement('div');
        div.className = `terminal-line ${type}`;
        div.textContent = `> ${text}`;
        terminalText.appendChild(div);
        terminalText.scrollTop = terminalText.scrollHeight;
    }

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // ==========================================================================
    // EDITOR INTERACTIONS
    // ==========================================================================
    function toggleEditMode() {
        const isEditable = editorOutputContent.getAttribute('contenteditable') === 'true';
        if (isEditable) {
            editorOutputContent.setAttribute('contenteditable', 'false');
            editorOutputContent.style.border = 'none';
            btnEditText.innerHTML = `<i class="fa-regular fa-edit"></i> Chỉnh sửa`;
            state.currentOutput = editorOutputContent.textContent;
            showToast('Đã lưu các thay đổi chỉnh sửa bài viết!', 'success');
            // Refresh mockup
            renderMockup(state.currentOutput, state.activePlatform);
        } else {
            editorOutputContent.setAttribute('contenteditable', 'true');
            editorOutputContent.style.border = '1px dashed var(--color-primary)';
            editorOutputContent.focus();
            btnEditText.innerHTML = `<i class="fa-solid fa-check"></i> Lưu nháp`;
            showToast('Chế độ chỉnh sửa trực tiếp đã bật. Nhấn Lưu nháp sau khi sửa xong.', 'info');
        }
    }

    function copyOutputToClipboard() {
        const text = editorOutputContent.textContent;
        navigator.clipboard.writeText(text)
            .then(() => {
                showToast('Đã sao chép nội dung bài viết!', 'success');
            })
            .catch(() => {
                showToast('Lỗi khi sao chép nội dung.', 'error');
            });
    }

    function downloadOutputAsFile() {
        const text = editorOutputContent.textContent;
        if (!text || text.startsWith('Hướng dẫn sử dụng')) {
            showToast('Chưa có nội dung để tải về.', 'warning');
            return;
        }
        
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `AI-social-post-${state.activePlatform}-${Date.now()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Đã tải xuống file .txt thành công!', 'success');
    }

    // ==========================================================================
    // MOCKUP PREVIEW RENDERING
    // ==========================================================================
    function cleanMarkdown(text) {
        // Simple regex clean to strip markdown formatting like ** or ### for clean visual text in mockup
        return text
            .replace(/\*\*(.*?)\*\*/g, '$1')
            .replace(/\*(.*?)\*/g, '$1')
            .replace(/###/g, '')
            .replace(/##/g, '')
            .replace(/#/g, '#');
    }

    function renderMockupPlaceholder(platform) {
        const config = platformConfig[platform];
        let placeholderHtml = '';

        // Default avatar for brand
        const defaultAvatar = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=60';

        if (platform === 'facebook') {
            mockupScrollContainerColor('#F0F2F5');
            placeholderHtml = `
                <div class="mockup-card fb-style">
                    <div class="card-header">
                        <img src="${defaultAvatar}" class="profile-img">
                        <div class="profile-info">
                            <div class="profile-name">Trang của bạn <i class="fa-solid fa-circle-check verify-badge"></i></div>
                            <div class="post-time">Vừa xong • <i class="fa-solid fa-earth-americas"></i></div>
                        </div>
                    </div>
                    <div class="card-body">
                        <p class="post-text">Bài viết demo Facebook sẽ hiển thị tại đây...</p>
                        <div class="post-media-placeholder">
                            <i class="fa-regular fa-image"></i>
                            <span>Xem trước bài đăng trực quan</span>
                        </div>
                    </div>
                    <div class="card-footer">
                        <div class="interactions-count">
                            <span class="likes-count"><i class="fa-solid fa-thumbs-up"></i> 142</span>
                            <span class="comments-shares">18 bình luận • 5 chia sẻ</span>
                        </div>
                        <div class="interaction-buttons">
                            <button><i class="fa-regular fa-thumbs-up"></i> Thích</button>
                            <button><i class="fa-regular fa-comment"></i> Bình luận</button>
                            <button><i class="fa-regular fa-share-square"></i> Chia sẻ</button>
                        </div>
                    </div>
                </div>
            `;
        } else if (platform === 'instagram') {
            mockupScrollContainerColor('#FFFFFF');
            placeholderHtml = `
                <div class="mockup-card insta-style">
                    <div class="card-header">
                        <img src="${defaultAvatar}" class="profile-img">
                        <div class="profile-name">your_brand</div>
                    </div>
                    <div class="post-media">
                        <i class="fa-brands fa-instagram"></i>
                        <span>Hình ảnh / Video đăng kèm</span>
                    </div>
                    <div class="card-actions">
                        <div class="actions-left">
                            <i class="fa-regular fa-heart"></i>
                            <i class="fa-regular fa-comment"></i>
                            <i class="fa-regular fa-paper-plane"></i>
                        </div>
                        <i class="fa-regular fa-bookmark"></i>
                    </div>
                    <div class="card-body">
                        <div class="likes-text">438 lượt thích</div>
                        <p class="caption-text"><span class="instagram-name">your_brand</span>Nội dung mô tả hình ảnh sẽ xuất hiện tại đây...</p>
                    </div>
                </div>
            `;
        } else if (platform === 'linkedin') {
            mockupScrollContainerColor('#F3F2F0');
            placeholderHtml = `
                <div class="mockup-card linkedin-style">
                    <div class="card-header">
                        <img src="${defaultAvatar}" class="profile-img">
                        <div class="profile-info">
                            <div class="profile-name">Tên của bạn <i class="fa-solid fa-circle-check verify-badge"></i></div>
                            <div class="profile-headline">Founder & CEO | Chuyên gia Truyền thông Số</div>
                            <div class="post-time">1 giờ trước • <i class="fa-solid fa-earth-americas"></i></div>
                        </div>
                    </div>
                    <div class="card-body">
                        <p class="post-text">Bài viết LinkedIn chia sẻ chuyên sâu sẽ xuất hiện tại đây...</p>
                    </div>
                    <div class="card-footer">
                        <button><i class="fa-regular fa-thumbs-up"></i> Thích</button>
                        <button><i class="fa-regular fa-comment"></i> Bình luận</button>
                        <button><i class="fa-solid fa-share"></i> Gửi</button>
                    </div>
                </div>
            `;
        } else if (platform === 'tiktok') {
            mockupScrollContainerColor('#000000');
            placeholderHtml = `
                <div class="mockup-card tiktok-style">
                    <div class="video-bg">
                        <i class="fa-brands fa-tiktok"></i>
                    </div>
                    <div class="ui-overlay">
                        <div class="overlay-top">
                            <span>Đang theo dõi</span>
                            <span class="active-tab" style="border-bottom: 2px solid white; padding-bottom: 2px;">Dành cho bạn</span>
                        </div>
                        <div class="overlay-right">
                            <div class="action-item">
                                <div class="action-icon avatar-icon"></div>
                            </div>
                            <div class="action-item">
                                <div class="action-icon"><i class="fa-solid fa-heart"></i></div>
                                <span>24.8K</span>
                            </div>
                            <div class="action-item">
                                <div class="action-icon"><i class="fa-solid fa-comment"></i></div>
                                <span>842</span>
                            </div>
                            <div class="action-item">
                                <div class="action-icon"><i class="fa-solid fa-bookmark"></i></div>
                                <span>1.2K</span>
                            </div>
                        </div>
                        <div class="overlay-bottom">
                            <div class="user-handle">@username</div>
                            <div class="caption">Nội dung mô tả ngắn gọn cho video TikTok của bạn sẽ hiển thị tại đây kèm hashtag...</div>
                        </div>
                    </div>
                </div>
            `;
        } else if (platform === 'x') {
            mockupScrollContainerColor('#000000');
            placeholderHtml = `
                <div class="mockup-card x-style">
                    <img src="${defaultAvatar}" class="profile-img">
                    <div class="tweet-content">
                        <div class="tweet-header">
                            <span class="user-name">Brand Name</span>
                            <span class="user-handle">@handle</span>
                            <span class="dot-sep">•</span>
                            <span class="tweet-time">2h</span>
                        </div>
                        <p class="tweet-text">Nội dung Tweet ngắn gọn dưới 280 từ sẽ hiển thị tại đây...</p>
                        <div class="tweet-actions">
                            <span><i class="fa-regular fa-comment"></i> 14</span>
                            <span><i class="fa-solid fa-retweet"></i> 5</span>
                            <span><i class="fa-regular fa-heart"></i> 96</span>
                            <span><i class="fa-regular fa-chart-bar"></i> 4.2K</span>
                        </div>
                    </div>
                </div>
            `;
        } else if (platform === 'threads') {
            mockupScrollContainerColor('#101010');
            placeholderHtml = `
                <div class="mockup-card threads-style">
                    <div class="left-column">
                        <img src="${defaultAvatar}" class="profile-img">
                        <div class="thread-line"></div>
                    </div>
                    <div class="right-column">
                        <div class="thread-header">
                            <span class="user-name">username</span>
                            <div class="thread-meta">
                                <span>45p</span>
                                <i class="fa-solid fa-ellipsis"></i>
                            </div>
                        </div>
                        <p class="thread-text">Nội dung đoạn hội thoại trên Threads sẽ hiển thị tại đây...</p>
                        <div class="thread-actions">
                            <i class="fa-regular fa-heart"></i>
                            <i class="fa-regular fa-comment"></i>
                            <i class="fa-solid fa-retweet"></i>
                            <i class="fa-regular fa-paper-plane"></i>
                        </div>
                        <div class="thread-footer">
                            <span>12 câu trả lời</span>
                            <span>•</span>
                            <span>98 lượt thích</span>
                        </div>
                    </div>
                </div>
            `;
        } else if (platform === 'ytshorts') {
            mockupScrollContainerColor('#000000');
            placeholderHtml = `
                <div class="mockup-card shorts-style">
                    <div class="shorts-bg">
                        <i class="fa-brands fa-youtube"></i>
                    </div>
                    <div class="ui-overlay">
                        <div class="overlay-top">
                            <span><i class="fa-solid fa-chevron-left"></i> Shorts</span>
                            <span><i class="fa-solid fa-camera"></i></span>
                        </div>
                        <div class="overlay-right">
                            <div class="action-item">
                                <div class="action-icon"><i class="fa-solid fa-thumbs-up"></i></div>
                                <span>1.8K</span>
                            </div>
                            <div class="action-item">
                                <div class="action-icon"><i class="fa-solid fa-thumbs-down"></i></div>
                                <span>Dislike</span>
                            </div>
                            <div class="action-item">
                                <div class="action-icon"><i class="fa-solid fa-comment"></i></div>
                                <span>142</span>
                            </div>
                            <div class="action-item">
                                <div class="action-icon"><i class="fa-solid fa-share"></i></div>
                                <span>Share</span>
                            </div>
                        </div>
                        <div class="overlay-bottom">
                            <div class="user-row">
                                <img src="${defaultAvatar}" class="profile-img">
                                <span class="user-handle">@ChannelName</span>
                                <button class="sub-btn">ĐĂNG KÝ</button>
                            </div>
                            <div class="caption">Tiêu đề video Shorts thu hút lượt nhấp chuột... #shorts #youtube</div>
                        </div>
                    </div>
                </div>
            `;
        }

        mockupCardContainer.innerHTML = placeholderHtml;
    }

    function mockupScrollContainerColor(color) {
        const container = document.querySelector('.mockup-scroll-container');
        if (container) {
            container.style.backgroundColor = color;
        }
    }

    function renderMockup(text, platform) {
        if (!text) return;

        const cleanText = cleanMarkdown(text);
        const defaultAvatar = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=60';
        let renderedHtml = '';

        if (platform === 'facebook') {
            mockupScrollContainerColor('#F0F2F5');
            renderedHtml = `
                <div class="mockup-card fb-style">
                    <div class="card-header">
                        <img src="${defaultAvatar}" class="profile-img">
                        <div class="profile-info">
                            <div class="profile-name">Trang của bạn <i class="fa-solid fa-circle-check verify-badge"></i></div>
                            <div class="post-time">Vừa xong • <i class="fa-solid fa-earth-americas"></i></div>
                        </div>
                    </div>
                    <div class="card-body">
                        <p class="post-text">${escapeHtml(cleanText)}</p>
                        <div class="post-media-placeholder">
                            <i class="fa-regular fa-image"></i>
                            <span>Hình ảnh kèm bài đăng</span>
                        </div>
                    </div>
                    <div class="card-footer">
                        <div class="interactions-count">
                            <span class="likes-count"><i class="fa-solid fa-thumbs-up"></i> 142</span>
                            <span class="comments-shares">18 bình luận • 5 chia sẻ</span>
                        </div>
                        <div class="interaction-buttons">
                            <button><i class="fa-regular fa-thumbs-up"></i> Thích</button>
                            <button><i class="fa-regular fa-comment"></i> Bình luận</button>
                            <button><i class="fa-regular fa-share-square"></i> Chia sẻ</button>
                        </div>
                    </div>
                </div>
            `;
        } else if (platform === 'instagram') {
            mockupScrollContainerColor('#FFFFFF');
            renderedHtml = `
                <div class="mockup-card insta-style">
                    <div class="card-header">
                        <img src="${defaultAvatar}" class="profile-img">
                        <div class="profile-name">your_brand</div>
                    </div>
                    <div class="post-media">
                        <i class="fa-brands fa-instagram"></i>
                        <span>Hình ảnh bài viết</span>
                    </div>
                    <div class="card-actions">
                        <div class="actions-left">
                            <i class="fa-regular fa-heart"></i>
                            <i class="fa-regular fa-comment"></i>
                            <i class="fa-regular fa-paper-plane"></i>
                        </div>
                        <i class="fa-regular fa-bookmark"></i>
                    </div>
                    <div class="card-body">
                        <div class="likes-text">438 lượt thích</div>
                        <p class="caption-text"><span class="instagram-name">your_brand</span>${escapeHtml(cleanText)}</p>
                    </div>
                </div>
            `;
        } else if (platform === 'linkedin') {
            mockupScrollContainerColor('#F3F2F0');
            renderedHtml = `
                <div class="mockup-card linkedin-style">
                    <div class="card-header">
                        <img src="${defaultAvatar}" class="profile-img">
                        <div class="profile-info">
                            <div class="profile-name">Tên của bạn <i class="fa-solid fa-circle-check verify-badge"></i></div>
                            <div class="profile-headline">Founder & CEO | Chuyên gia Truyền thông Số</div>
                            <div class="post-time">Vừa xong • <i class="fa-solid fa-earth-americas"></i></div>
                        </div>
                    </div>
                    <div class="card-body">
                        <p class="post-text">${escapeHtml(cleanText)}</p>
                    </div>
                    <div class="card-footer">
                        <button><i class="fa-regular fa-thumbs-up"></i> Thích</button>
                        <button><i class="fa-regular fa-comment"></i> Bình luận</button>
                        <button><i class="fa-solid fa-share"></i> Gửi</button>
                    </div>
                </div>
            `;
        } else if (platform === 'tiktok') {
            mockupScrollContainerColor('#000000');
            renderedHtml = `
                <div class="mockup-card tiktok-style">
                    <div class="video-bg">
                        <i class="fa-brands fa-tiktok"></i>
                    </div>
                    <div class="ui-overlay">
                        <div class="overlay-top">
                            <span>Đang theo dõi</span>
                            <span style="border-bottom: 2px solid white; padding-bottom: 2px;">Dành cho bạn</span>
                        </div>
                        <div class="overlay-right">
                            <div class="action-item">
                                <div class="action-icon avatar-icon"></div>
                            </div>
                            <div class="action-item">
                                <div class="action-icon"><i class="fa-solid fa-heart"></i></div>
                                <span>24.8K</span>
                            </div>
                            <div class="action-item">
                                <div class="action-icon"><i class="fa-solid fa-comment"></i></div>
                                <span>842</span>
                            </div>
                            <div class="action-item">
                                <div class="action-icon"><i class="fa-solid fa-bookmark"></i></div>
                                <span>1.2K</span>
                            </div>
                        </div>
                        <div class="overlay-bottom">
                            <div class="user-handle">@username</div>
                            <div class="caption">${escapeHtml(cleanText)}</div>
                        </div>
                    </div>
                </div>
            `;
        } else if (platform === 'x') {
            mockupScrollContainerColor('#000000');
            renderedHtml = `
                <div class="mockup-card x-style">
                    <img src="${defaultAvatar}" class="profile-img">
                    <div class="tweet-content">
                        <div class="tweet-header">
                            <span class="user-name">Brand Name</span>
                            <span class="user-handle">@handle</span>
                            <span class="dot-sep">•</span>
                            <span class="tweet-time">1s</span>
                        </div>
                        <p class="tweet-text">${escapeHtml(cleanText)}</p>
                        <div class="tweet-actions">
                            <span><i class="fa-regular fa-comment"></i> 0</span>
                            <span><i class="fa-solid fa-retweet"></i> 0</span>
                            <span><i class="fa-regular fa-heart"></i> 0</span>
                            <span><i class="fa-regular fa-chart-bar"></i> 1</span>
                        </div>
                    </div>
                </div>
            `;
        } else if (platform === 'threads') {
            mockupScrollContainerColor('#101010');
            renderedHtml = `
                <div class="mockup-card threads-style">
                    <div class="left-column">
                        <img src="${defaultAvatar}" class="profile-img">
                        <div class="thread-line"></div>
                    </div>
                    <div class="right-column">
                        <div class="thread-header">
                            <span class="user-name">username</span>
                            <div class="thread-meta">
                                <span>Vừa xong</span>
                                <i class="fa-solid fa-ellipsis"></i>
                            </div>
                        </div>
                        <p class="thread-text">${escapeHtml(cleanText)}</p>
                        <div class="thread-actions">
                            <i class="fa-regular fa-heart"></i>
                            <i class="fa-regular fa-comment"></i>
                            <i class="fa-solid fa-retweet"></i>
                            <i class="fa-regular fa-paper-plane"></i>
                        </div>
                        <div class="thread-footer">
                            <span>0 câu trả lời</span>
                            <span>•</span>
                            <span>0 lượt thích</span>
                        </div>
                    </div>
                </div>
            `;
        } else if (platform === 'ytshorts') {
            mockupScrollContainerColor('#000000');
            renderedHtml = `
                <div class="mockup-card shorts-style">
                    <div class="shorts-bg">
                        <i class="fa-brands fa-youtube"></i>
                    </div>
                    <div class="ui-overlay">
                        <div class="overlay-top">
                            <span><i class="fa-solid fa-chevron-left"></i> Shorts</span>
                            <span><i class="fa-solid fa-camera"></i></span>
                        </div>
                        <div class="overlay-right">
                            <div class="action-item">
                                <div class="action-icon"><i class="fa-solid fa-thumbs-up"></i></div>
                                <span>0</span>
                            </div>
                            <div class="action-item">
                                <div class="action-icon"><i class="fa-solid fa-thumbs-down"></i></div>
                                <span>Dislike</span>
                            </div>
                            <div class="action-item">
                                <div class="action-icon"><i class="fa-solid fa-comment"></i></div>
                                <span>0</span>
                            </div>
                            <div class="action-item">
                                <div class="action-icon"><i class="fa-solid fa-share"></i></div>
                                <span>Share</span>
                            </div>
                        </div>
                        <div class="overlay-bottom">
                            <div class="user-row">
                                <img src="${defaultAvatar}" class="profile-img">
                                <span class="user-handle">@ChannelName</span>
                                <button class="sub-btn">ĐĂNG KÝ</button>
                            </div>
                            <div class="caption">${escapeHtml(cleanText)}</div>
                        </div>
                    </div>
                </div>
            `;
        }

        mockupCardContainer.innerHTML = renderedHtml;
    }

    function escapeHtml(text) {
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // ==========================================================================
    // HISTORY & DRAFT MANAGEMENT
    // ==========================================================================
    function saveToHistory(item) {
        state.history.unshift(item);
        if (state.history.length > 50) {
            state.history.pop(); // limit size
        }
        localStorage.setItem('social_writer_history', JSON.stringify(state.history));
        renderHistory();
    }

    function loadHistory() {
        const saved = localStorage.getItem('social_writer_history');
        if (saved) {
            try {
                state.history = JSON.parse(saved);
            } catch (e) {
                console.error('Error loading history', e);
            }
        }
        renderHistory();
    }

    function renderHistory() {
        historyCount.textContent = state.history.length;
        
        if (state.history.length === 0) {
            historyItemsContainer.innerHTML = `
                <div class="empty-history">
                    <i class="fa-solid fa-box-open"></i>
                    <p>Chưa có lịch sử tạo bài viết. Các bài viết đã tạo thành công sẽ tự động lưu lại đây.</p>
                </div>
            `;
            return;
        }

        historyItemsContainer.innerHTML = state.history.map(item => `
            <div class="history-item-card" data-id="${item.id}">
                <div class="history-item-header">
                    <div class="history-item-meta">
                        <span class="history-platform-badge ${item.platform}">${item.platform}</span>
                        <span class="history-item-date">${item.date}</span>
                    </div>
                    <button class="btn-delete-history btn-danger-outline" style="border:none; padding:4px 8px; font-size:0.75rem;"><i class="fa-regular fa-trash-can"></i></button>
                </div>
                <div class="history-item-body">${escapeHtml(item.content)}</div>
                <div class="history-item-actions">
                    <button class="btn-restore-history btn btn-secondary" style="padding: 6px 12px; font-size: 0.75rem;"><i class="fa-solid fa-arrow-rotate-left"></i> Xem / Nạp lại</button>
                </div>
            </div>
        `).join('');

        // Wire up delete and restore buttons in history
        const deleteButtons = historyItemsContainer.querySelectorAll('.btn-delete-history');
        deleteButtons.forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                const card = this.closest('.history-item-card');
                const id = parseInt(card.getAttribute('data-id'));
                deleteHistoryItem(id);
            });
        });

        const restoreButtons = historyItemsContainer.querySelectorAll('.btn-restore-history');
        restoreButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const card = this.closest('.history-item-card');
                const id = parseInt(card.getAttribute('data-id'));
                restoreHistoryItem(id);
            });
        });
    }

    function deleteHistoryItem(id) {
        state.history = state.history.filter(item => item.id !== id);
        localStorage.setItem('social_writer_history', JSON.stringify(state.history));
        renderHistory();
        showToast('Đã xóa bài viết khỏi lịch sử!', 'info');
    }

    function restoreHistoryItem(id) {
        const item = state.history.find(item => item.id === id);
        if (item) {
            state.currentOutput = item.content;
            editorOutputContent.textContent = item.content;
            
            // Switch platform button representation
            const platBtn = document.querySelector(`.btn-platform[data-platform="${item.platform}"]`);
            if (platBtn) {
                platBtn.click();
            } else {
                renderMockup(item.content, item.platform);
            }
            
            // Navigate to the editor tab
            document.querySelector('.tab-btn[data-tab="tab-editor"]').click();
            showToast('Đã tải lại bài viết từ lịch sử lên trình chỉnh sửa!', 'success');
        }
    }

    function filterHistory() {
        const query = searchHistoryInput.value.toLowerCase().trim();
        const cards = historyItemsContainer.querySelectorAll('.history-item-card');
        
        cards.forEach(card => {
            const body = card.querySelector('.history-item-body').textContent.toLowerCase();
            const badge = card.querySelector('.history-platform-badge').textContent.toLowerCase();
            if (body.includes(query) || badge.includes(query)) {
                card.style.display = 'flex';
            } else {
                card.style.display = 'none';
            }
        });
    }

    function clearHistory() {
        if (state.history.length === 0) return;
        
        if (confirm('Bạn có chắc chắn muốn xóa toàn bộ lịch sử tạo bài không? Hành động này không thể hoàn tác.')) {
            state.history = [];
            localStorage.removeItem('social_writer_history');
            renderHistory();
            showToast('Lịch sử đã được dọn sạch!', 'info');
        }
    }

    // ==========================================================================
    // INITIALIZE APPLICATION
    // ==========================================================================
    init();

    // ==========================================================================
    // ELECTRON AUTO UPDATER LOGIC
    // ==========================================================================
    if (window.electronAPI) {
        const updateBanner = document.getElementById('update-banner');
        const updateMessage = document.getElementById('update-message');
        const btnRestartApp = document.getElementById('btn-restart-app');
        const btnCloseUpdate = document.getElementById('btn-close-update');

        btnCloseUpdate.addEventListener('click', () => {
            updateBanner.classList.add('hidden');
        });

        btnRestartApp.addEventListener('click', () => {
            window.electronAPI.restartApp();
        });

        window.electronAPI.onUpdateAvailable((info) => {
            updateBanner.classList.remove('hidden');
            updateMessage.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Có phiên bản mới đang được tải xuống... (v' + (info?.version || '') + ')';
        });

        window.electronAPI.onDownloadProgress((progressObj) => {
            updateMessage.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang tải bản cập nhật: ' + Math.round(progressObj.percent) + '%';
        });

        window.electronAPI.onUpdateDownloaded((info) => {
            updateMessage.innerHTML = '<i class="fa-solid fa-circle-check" style="color: #10B981;"></i> Bản cập nhật v' + (info?.version || '') + ' đã tải xong! Khởi động lại phần mềm để cài đặt ngay.';
            btnRestartApp.classList.remove('hidden');
            showToast('Bản cập nhật mới đã tải xong! Vui lòng khởi động lại phần mềm để nâng cấp.', 'success');
        });
    }
});
