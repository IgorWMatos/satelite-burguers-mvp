/* app.js */
// ==========================================
// 1. DADOS (Data Source)
// ==========================================
const formatPrice = (price) => price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Telefone do restaurante para redirecionamento do pedido (Substitua pelo real)
const WHATSAPP_NUMBER = "5511965669096"; 

const menuItems = [
    { id: 1, name: 'Smash Paulistano', desc: 'Duas carnes 90g na chapa bem quente, queijo prato derretido, maionese da casa no pão brioche.', price: 32.90, category: 'beef', tags: ['bestseller'] },
    { id: 2, name: 'O Monstrão', desc: 'Hambúrguer 180g, tiras grossas de bacon rústico, cheddar inglês original, cebola crispy e molho BBQ defumado.', price: 42.90, category: 'beef', tags: [] },
    { id: 3, name: 'Frango Crocante', desc: 'Sobrecoxa desossada e empanada na panko, alface americana estalando, picles e maionese verde.', price: 29.90, category: 'chicken', tags: [] },
    { id: 4, name: 'Vegano de Respeito', desc: 'Blend vegetal grelhado, queijo de castanhas, rúcula fresca, tomate confit no pão australiano.', price: 36.90, category: 'veggie', tags: ['new'] },
    { id: 5, name: 'Trufado Burger', desc: 'Hambúrguer 180g, camada generosa de queijo brie, maionese trufada original e cogumelos salteados na manteiga.', price: 48.90, category: 'beef', tags: [] },
    { id: 6, name: 'Inferno Smash', desc: 'Duas carnes 90g, pepper jack, fatias de jalapeño fresco, bacon e molho sriracha da casa.', price: 38.90, category: 'beef', tags: ['spicy'] },
    { id: 7, name: 'Cheddar Melt', desc: 'Hambúrguer 180g mergulhado em uma piscina de cheddar cremoso e cebola caramelizada por 4 horas.', price: 39.90, category: 'beef', tags: ['bestseller'] },
    { id: 8, name: 'Choripán Smash', desc: 'Blend de linguiça artesanal prensado na chapa, provolone, chimichurri fresco e maionese de alho confit.', price: 34.90, category: 'beef', tags: ['new'] }
];

const combos = [
    { id: 'c1', name: 'Combo da Galera', desc: '2 Smash Paulistano + 2 Fritas + 2 Refrescos. Ideal para dividir.', price: 89.90, originalPrice: 110.00, tags: ['oferta'] },
    { id: 'c2', name: 'Mata-Fome Bruto', desc: '1 Monstrão + Porção de Fritas com Cheddar e Bacon + Refresco Grande.', price: 59.90, originalPrice: 70.00, tags: ['bestseller'] },
    { id: 'c3', name: 'Combo Veggie', desc: '1 Vegano de Respeito + Porção de Onion Rings crocantes + Suco Natural.', price: 49.90, originalPrice: 60.00, tags: [] }
];

const faqs = [
    { q: 'Vocês entregam em quais regiões?', a: 'Nosso raio de atuação é focado para manter a qualidade: 7km da loja em Pinheiros, São Paulo.' },
    { q: 'Tem opção sem glúten?', a: 'Temos pães sem glúten sob encomenda. Importante: devido à nossa chapa compartilhada, não garantimos ausência de contaminação cruzada.' },
    { q: 'Quais as formas de pagamento?', a: 'O motoboy leva a maquininha. Aceitamos PIX, Crédito, Débito, VR, Sodexo, Ticket e Alelo.' },
    { q: 'Posso tirar um ingrediente?', a: 'Sim. Utilize a opção "Customizar" ao adicionar seu burger no pedido.' }
];

const testimonials = [
    { text: "A crostinha da carne é insana. Dá pra ver que a chapa é quente de verdade. Melhor smash do bairro.", author: "Rafael C." },
    { text: "Chegou em 25 minutos, fumaçando. A maionese verde é um absurdo de boa. Já pedi 3 vezes essa semana.", author: "Mariana S." },
    { text: "Pedi o Monstrão e me surpreendeu. Bacon grosso e muito queijo. Vale cada centavo pago.", author: "João P." }
];

// ==========================================
// 2. ESTADO E CARRINHO (State)
// ==========================================
let cart = JSON.parse(localStorage.getItem('satelite_cart')) || [];
const TAX_RATE = 8.90; 
let currentModalItem = null;

// ==========================================
// 3. RENDERIZAÇÃO DE UI
// ==========================================
const renderMenu = (items) => {
    const grid = document.getElementById('menu-grid');
    grid.innerHTML = items.map(item => `
        <article class="card">
            <div class="card-img img-placeholder">[FOTO: ${item.name.toUpperCase()}]</div>
            <div class="card-tags">
                ${item.tags.map(tag => {
                    let label = tag, cls = tag;
                    if(tag === 'bestseller') { label = 'Mais Vendido'; }
                    if(tag === 'new') { label = 'Novidade'; }
                    if(tag === 'spicy') { label = 'Apimentado 🌶️'; }
                    return `<span class="tag ${cls}">${label}</span>`;
                }).join('')}
            </div>
            <div class="card-content">
                <h3 class="card-title font-display">${item.name}</h3>
                <p class="card-desc">${item.desc}</p>
                <div class="card-footer">
                    <span class="card-price">${formatPrice(item.price)}</span>
                </div>
                <div class="card-actions">
                    <button class="btn btn-outline btn-small customize-btn" data-id="${item.id}">Personalizar</button>
                    <button class="btn btn-primary btn-small add-cart-btn" data-id="${item.id}" data-type="menu">Adicionar</button>
                </div>
            </div>
        </article>
    `).join('');
};

const renderCombos = () => {
    const grid = document.getElementById('deals-grid');
    grid.innerHTML = combos.map(item => `
        <article class="card deal-card">
             <div class="card-tags">
                <span class="tag oferta">🔥 Oferta Especial</span>
            </div>
            <div class="card-content">
                <h3 class="card-title font-display">${item.name}</h3>
                <p class="card-desc">${item.desc}</p>
                <div class="card-footer">
                    <div>
                        <span class="price-strike">${formatPrice(item.originalPrice)}</span><br>
                        <span class="card-price discounted">${formatPrice(item.price)}</span>
                    </div>
                </div>
                <button class="btn btn-primary btn-block add-cart-btn mt-1" data-id="${item.id}" data-type="combo">Garantir Oferta</button>
            </div>
        </article>
    `).join('');
};

const renderTestimonials = () => {
    const grid = document.getElementById('testimonials-grid');
    grid.innerHTML = testimonials.map(t => `
        <div class="testimonial-card">
            <div>
                <div class="stars">★★★★★</div>
                <p class="t-text">"${t.text}"</p>
            </div>
            <p class="t-author">${t.author}</p>
        </div>
    `).join('');
};

const renderFAQ = () => {
    const acc = document.getElementById('faq-accordion');
    acc.innerHTML = faqs.map((f, i) => `
        <div class="accordion-item">
            <button class="accordion-header font-display" aria-expanded="false" aria-controls="faq-content-${i}" id="faq-header-${i}">
                ${f.q}
            </button>
            <div class="accordion-content" id="faq-content-${i}" role="region" aria-labelledby="faq-header-${i}">
                <p>${f.a}</p>
            </div>
        </div>
    `).join('');
};

// ==========================================
// 4. LÓGICA DO CARRINHO E CHECKOUT
// ==========================================
const saveCart = () => {
    localStorage.setItem('sampa_cart', JSON.stringify(cart));
    updateCartUI();
};

const addToCart = (product, quantity = 1, options = { size: 'Padrão', extras: [], notes: '', extraPrice: 0 }) => {
    const existingIndex = cart.findIndex(item => 
        item.id === product.id && 
        JSON.stringify(item.options) === JSON.stringify(options)
    );

    if (existingIndex > -1) {
        cart[existingIndex].qty += quantity;
    } else {
        cart.push({ ...product, qty: quantity, options });
    }
    
    saveCart();
    showToast(`Adicionado: ${product.name}`);
};

const removeFromCart = (index) => {
    cart.splice(index, 1);
    saveCart();
};

const updateQty = (index, delta) => {
    if (cart[index].qty + delta > 0) {
        cart[index].qty += delta;
        saveCart();
    } else {
        removeFromCart(index);
    }
};

const updateCartUI = () => {
    const countEl = document.getElementById('cart-count');
    const itemsEl = document.getElementById('cart-items');
    const subtotalEl = document.getElementById('cart-subtotal');
    const totalEl = document.getElementById('cart-total');

    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    countEl.textContent = totalItems;

    if (cart.length === 0) {
        itemsEl.innerHTML = '<p class="cart-empty">Nenhum burger na chapa ainda.</p>';
        subtotalEl.textContent = formatPrice(0);
        totalEl.textContent = formatPrice(0);
        document.getElementById('checkout-btn').disabled = true;
        return;
    }

    document.getElementById('checkout-btn').disabled = false;
    let subtotal = 0;
    
    itemsEl.innerHTML = cart.map((item, index) => {
        const itemUnitPrice = item.price + (item.options?.extraPrice || 0);
        const itemTotal = itemUnitPrice * item.qty;
        subtotal += itemTotal;
        
        let optionsText = '';
        if (item.options && (item.options.size !== 'Padrão' || item.options.extras.length > 0 || item.options.notes)) {
            optionsText = `<div class="cart-item-options">
                ${item.options.size !== 'Padrão' ? `Tamanho: ${item.options.size}<br>` : ''}
                ${item.options.extras.length > 0 ? `Adicionais: ${item.options.extras.join(', ')}<br>` : ''}
                ${item.options.notes ? `Obs: ${item.options.notes}` : ''}
            </div>`;
        }

        return `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.name}</div>
                    ${optionsText}
                    <span class="cart-item-price">${formatPrice(itemUnitPrice)}</span>
                </div>
                <div class="cart-item-controls">
                    <button class="qty-btn" onclick="updateQty(${index}, -1)">&minus;</button>
                    <span style="font-weight: bold;">${item.qty}</span>
                    <button class="qty-btn" onclick="updateQty(${index}, 1)">&plus;</button>
                </div>
            </div>
        `;
    }).join('');

    subtotalEl.textContent = formatPrice(subtotal);
    totalEl.textContent = formatPrice(subtotal + TAX_RATE);
};

// Geração de Link Dinâmico para WhatsApp
const generateWhatsAppLink = () => {
    let text = `🔥 *NOVO PEDIDO - SATÉLITE BURGUER'S* 🔥\n\n`;
    let subtotal = 0;

    cart.forEach(item => {
        const itemUnitPrice = item.price + (item.options?.extraPrice || 0);
        subtotal += (itemUnitPrice * item.qty);
        
        text += `*${item.qty}x ${item.name}* (${formatPrice(itemUnitPrice)})\n`;
        if (item.options?.size !== 'Padrão') text += `   ├ Tamanho: ${item.options.size}\n`;
        if (item.options?.extras?.length > 0) text += `   ├ Extras: ${item.options.extras.join(', ')}\n`;
        if (item.options?.notes) text += `   └ Obs: ${item.options.notes}\n`;
        text += `\n`;
    });

    const total = subtotal + TAX_RATE;
    text += `*Subtotal:* ${formatPrice(subtotal)}\n`;
    text += `*Taxa de Entrega:* ${formatPrice(TAX_RATE)}\n`;
    text += `*TOTAL A PAGAR:* ${formatPrice(total)}\n\n`;
    text += `Aguardo confirmação do tempo de entrega!`;

    const encodedText = encodeURIComponent(text);
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedText}`;
};

// ==========================================
// 5. INTERAÇÕES DE UI (Modais e Drawers)
// ==========================================
const toggleDrawer = (drawerId, overlayId, forceState) => {
    const drawer = document.getElementById(drawerId);
    const overlay = document.getElementById(overlayId);
    const isOpen = drawer.classList.contains('open');
    const newState = forceState !== undefined ? forceState : !isOpen;

    if (newState) {
        drawer.classList.add('open');
        overlay.classList.add('active');
        drawer.setAttribute('aria-hidden', 'false');
    } else {
        drawer.classList.remove('open');
        overlay.classList.remove('active');
        drawer.setAttribute('aria-hidden', 'true');
    }
};

const openCustomizeModal = (productId) => {
    currentModalItem = menuItems.find(i => i.id == productId);
    document.getElementById('modal-title').textContent = currentModalItem.name;
    
    // Reset inputs
    document.querySelector('input[name="size"][value="single"]').checked = true;
    document.querySelectorAll('#extras-options input').forEach(cb => cb.checked = false);
    document.getElementById('order-notes').value = '';
    updateModalPrice();

    const modal = document.getElementById('customize-modal');
    const overlay = document.getElementById('modal-overlay');
    modal.classList.add('active');
    overlay.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
};

const closeCustomizeModal = () => {
    const modal = document.getElementById('customize-modal');
    const overlay = document.getElementById('modal-overlay');
    modal.classList.remove('active');
    overlay.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    currentModalItem = null;
};

const updateModalPrice = () => {
    if (!currentModalItem) return;
    let extra = 0;
    const sizeInput = document.querySelector('input[name="size"]:checked');
    if (sizeInput) extra += parseFloat(sizeInput.dataset.price);
    
    document.querySelectorAll('#extras-options input:checked').forEach(cb => {
        extra += parseFloat(cb.dataset.price);
    });

    document.getElementById('modal-price-display').textContent = formatPrice(currentModalItem.price + extra);
};

const showToast = (message) => {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => { toast.remove(); }, 3000);
};

// ==========================================
// 6. INICIALIZAÇÃO E EVENTOS DOM
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    renderMenu(menuItems);
    renderCombos();
    renderTestimonials();
    renderFAQ();
    updateCartUI();

    // Filtros
    const filterBtns = document.querySelectorAll('.filter-btn');
    const updateMenuGrid = (filter) => {
        let filtered = menuItems.filter(item => filter === 'all' || item.category === filter);
        renderMenu(filtered);
    };

    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            updateMenuGrid(e.target.dataset.filter);
        });
    });

    // Delegação de Eventos (Botões gerados dinamicamente)
    document.addEventListener('click', (e) => {
        // Add to cart direto
        if (e.target.classList.contains('add-cart-btn')) {
            const id = e.target.dataset.id;
            const type = e.target.dataset.type;
            const product = type === 'menu' ? menuItems.find(i => i.id == id) : combos.find(c => c.id == id);
            if (product) addToCart(product);
        }
        // Abrir customização
        if (e.target.classList.contains('customize-btn')) {
            openCustomizeModal(e.target.dataset.id);
        }
    });

    // Eventos do Modal
    document.getElementById('size-options').addEventListener('change', updateModalPrice);
    document.getElementById('extras-options').addEventListener('change', updateModalPrice);
    document.getElementById('close-modal').addEventListener('click', closeCustomizeModal);
    document.getElementById('modal-overlay').addEventListener('click', closeCustomizeModal);
    
    document.getElementById('confirm-customization').addEventListener('click', () => {
        if (!currentModalItem) return;
        
        const sizeInput = document.querySelector('input[name="size"]:checked');
        const sizeLabel = sizeInput.value === 'double' ? 'Duplo' : 'Padrão';
        let extraPrice = parseFloat(sizeInput.dataset.price);
        
        const extras = [];
        document.querySelectorAll('#extras-options input:checked').forEach(cb => {
            extras.push(cb.nextElementSibling.querySelector('.chk-name').textContent);
            extraPrice += parseFloat(cb.dataset.price);
        });

        const notes = document.getElementById('order-notes').value.trim();

        addToCart(currentModalItem, 1, { size: sizeLabel, extras, notes, extraPrice });
        closeCustomizeModal();
    });

    // Eventos do Carrinho
    document.getElementById('cart-toggle').addEventListener('click', () => toggleDrawer('cart-drawer', 'cart-overlay'));
    document.getElementById('close-cart').addEventListener('click', () => toggleDrawer('cart-drawer', 'cart-overlay', false));
    document.getElementById('cart-overlay').addEventListener('click', () => toggleDrawer('cart-drawer', 'cart-overlay', false));
    
    // Finalizar Checkout no WhatsApp
    document.getElementById('checkout-btn').addEventListener('click', () => {
        if (cart.length === 0) return;
        window.open(generateWhatsAppLink(), '_blank');
        // Opcional: Limpar carrinho após envio
        // cart = []; saveCart(); toggleDrawer('cart-drawer', 'cart-overlay', false);
    });

    // Acordeão FAQ
    document.getElementById('faq-accordion').addEventListener('click', (e) => {
        const header = e.target.closest('.accordion-header');
        if (!header) return;
        
        const isExpanded = header.getAttribute('aria-expanded') === 'true';
        const content = document.getElementById(header.getAttribute('aria-controls'));
        
        document.querySelectorAll('.accordion-header').forEach(h => {
            h.setAttribute('aria-expanded', 'false');
            document.getElementById(h.getAttribute('aria-controls')).style.maxHeight = null;
        });

        if (!isExpanded) {
            header.setAttribute('aria-expanded', 'true');
            content.style.maxHeight = content.scrollHeight + "px";
        }
    });

    // Scroll Header (Efeito vidro escuro)
    const header = document.getElementById('main-header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 10) {
            header.style.backgroundColor = 'rgba(10, 10, 10, 0.95)';
            header.style.boxShadow = '0 4px 20px rgba(0,0,0,0.5)';
        } else {
            header.style.backgroundColor = 'rgba(10, 10, 10, 0.8)';
            header.style.boxShadow = 'none';
        }
    });
});

// Expoe função para handlers inline do carrinho

window.updateQty = updateQty;
