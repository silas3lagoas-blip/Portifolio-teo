
    // Variáveis globais
    let currentQR = null;
    let currentQRCodeObject = null;
    
    // Elementos
    const qrInput = document.getElementById('qrInput');
    const generateBtn = document.getElementById('generateBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const qrcodeContainer = document.getElementById('qrcode-container');
    const currentLinkText = document.getElementById('currentLinkText');
    const socialContainer = document.getElementById('socialShareButtons');
    
    // Função para gerar QR Code
    function generateQRCode() {
        let text = qrInput.value.trim();
        if (!text) {
            alert("Por favor, digite um link ou texto para gerar o QR Code");
            return;
        }
        
        // Se não começa com http, adiciona https://
        if (!text.startsWith('http://') && !text.startsWith('https://')) {
            text = 'https://' + text;
            qrInput.value = text;
        }
        
        // Limpa container
        qrcodeContainer.innerHTML = '';
        
        // Gera novo QR Code
        new QRCode(qrcodeContainer, {
            text: text,
            width: 200,
            height: 200,
            colorDark: "#1b4d2e",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });
        
        // Atualiza o texto do link na área
        currentLinkText.innerText = text;
        
        // Atualiza botões de compartilhamento
        updateShareButtons(text);
    }
    
    // Atualiza os botões de compartilhamento com o link atual
    function updateShareButtons(url) {
        const encodedUrl = encodeURIComponent(url);
        const shareText = encodeURIComponent("🌱 SB Soluções Agroflorestal - Confira nosso trabalho! Use o QR Code para acessar:");
        
        const whatsappUrl = `https://wa.me/?text=${shareText}%20${encodedUrl}`;
        const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
        const twitterUrl = `https://twitter.com/intent/tweet?text=${shareText}&url=${encodedUrl}`;
        const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
        
        socialContainer.innerHTML = `
            <a href="${whatsappUrl}" target="_blank" class="social-btn whatsapp"><i class="fab fa-whatsapp"></i> WhatsApp</a>
            <a href="${facebookUrl}" target="_blank" class="social-btn facebook"><i class="fab fa-facebook-f"></i> Facebook</a>
            <a href="${twitterUrl}" target="_blank" class="social-btn twitter"><i class="fab fa-twitter"></i> Twitter</a>
            <a href="${linkedinUrl}" target="_blank" class="social-btn linkedin"><i class="fab fa-linkedin-in"></i> LinkedIn</a>
        `;
    }
    
    // Função para baixar QR Code + Link como imagem
    async function downloadQRWithInfo() {
        const captureArea = document.getElementById('qrCaptureArea');
        
        // Adiciona um estilo temporário para garantir que tudo seja capturado
        const originalStyle = captureArea.style.cssText;
        captureArea.style.backgroundColor = '#fafef7';
        captureArea.style.padding = '2rem';
        captureArea.style.borderRadius = '1.5rem';
        
        try {
            // Usa html2canvas para capturar a área
            const canvas = await html2canvas(captureArea, {
                scale: 3, // Alta resolução
                backgroundColor: '#fafef7',
                logging: false,
                useCORS: true
            });
            
            // Cria link para download
            const link = document.createElement('a');
            const timestamp = new Date().toISOString().slice(0,19).replace(/:/g, '-');
            link.download = `qrcode_sb_agroflorestal_${timestamp}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
            
        } catch (error) {
            console.error('Erro ao gerar imagem:', error);
            alert('Erro ao gerar imagem. Tente novamente.');
        } finally {
            captureArea.style.cssText = originalStyle;
        }
    }
    
    // Gerar QR Code ao carregar a página (valor padrão)
    window.addEventListener('load', () => {
        // Define um valor padrão interessante: link para o portfólio
        const defaultUrl = window.location.origin + '/index.html';
        qrInput.value = defaultUrl;
        generateQRCode();
    });
    
    // Evento do botão gerar
    generateBtn.addEventListener('click', generateQRCode);
    
    // Enter no input também gera
    qrInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') generateQRCode();
    });
    
    // Evento de download
    downloadBtn.addEventListener('click', downloadQRWithInfo);
    
    // Pequena melhoria: se o usuário clicar nos botões sociais, já leva o link atual
    // Os botões já são atualizados dinamicamente