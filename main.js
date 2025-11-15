let swipeInstance;
let currentSlide = 0;
let selectedTextElement = null;
let draggedElement = null;
let dragOffset = { x: 0, y: 0 };

function initSwipe() {
  swipeInstance = new Swipe(document.getElementById('swipeContainer'), {
    startSlide: 0,
    speed: 400,
    continuous: true,
    disableScroll: false,
    stopPropagation: false,
    callback: function(index, elem) {
      currentSlide = index;
      updateDots();
      deselectText();
    }
  });
}

function updateDots() {
  const dots = document.querySelectorAll('.dot');
  dots.forEach((dot, index) => {
    if (index === currentSlide) {
      dot.classList.add('active');
    } else {
      dot.classList.remove('active');
    }
  });
}

document.getElementById('prevBtn').addEventListener('click', () => {
  swipeInstance.prev();
});

document.getElementById('nextBtn').addEventListener('click', () => {
  swipeInstance.next();
});

document.querySelectorAll('.dot').forEach((dot, index) => {
  dot.addEventListener('click', () => {
    swipeInstance.slide(index);
  });
});

document.getElementById('addTextBtn').addEventListener('click', () => {
  const canvas = document.querySelector(`.image-canvas[data-slide="${currentSlide}"]`);
  const textCount = canvas.querySelectorAll('.text-overlay').length;

  const newText = document.createElement('div');
  newText.className = 'text-overlay';
  newText.setAttribute('data-text-id', Date.now());
  newText.textContent = 'New Text';
  newText.style.top = '50%';
  newText.style.left = '50%';

  canvas.appendChild(newText);
  setupTextDrag(newText);
  selectText(newText);
});

document.getElementById('backToOptions').addEventListener('click', () => {
  document.getElementById('sidebarContent').classList.remove('hidden');
  document.getElementById('textEditor').classList.add('hidden');
  deselectText();
});

document.getElementById('deleteTextBtn').addEventListener('click', () => {
  if (selectedTextElement) {
    selectedTextElement.remove();
    document.getElementById('sidebarContent').classList.remove('hidden');
    document.getElementById('textEditor').classList.add('hidden');
    selectedTextElement = null;
  }
});


function selectText(textElement) {
  if (selectedTextElement) {
    selectedTextElement.classList.remove('selected');
  }

  selectedTextElement = textElement;
  textElement.classList.add('selected');

  document.getElementById('sidebarContent').classList.add('hidden');
  document.getElementById('textEditor').classList.remove('hidden');




  const computedStyle = window.getComputedStyle(textElement);
  document.getElementById('textContent').value = textElement.textContent;
  document.getElementById('fontFamily').value = textElement.style.fontFamily || 'Arial';
  document.getElementById('fontSize').value = parseInt(textElement.style.fontSize) || 20;
  document.getElementById('textColor').value = rgbToHex(textElement.style.color) || '#000000';
  document.getElementById('textAlign').value = textElement.style.textAlign || 'center';
  document.getElementById('lineHeight').value = textElement.style.lineHeight || '1.5';
  document.getElementById('lineHeightValue').textContent = textElement.style.lineHeight || '1.5';

  const startAnim = textElement.getAttribute('data-start-animation') || 'none';
  const endAnim = textElement.getAttribute('data-end-animation') || 'none';
  document.getElementById('startAnimation').value = startAnim;
  document.getElementById('endAnimation').value = endAnim;
}


function deselectText() {
  if (selectedTextElement) {
    selectedTextElement.classList.remove('selected');
    selectedTextElement = null;
  }
  document.getElementById('sidebarContent').classList.remove('hidden');
  document.getElementById('textEditor').classList.add('hidden');
}


document.getElementById('textContent').addEventListener('input', (e) => {
  if (selectedTextElement) {
    selectedTextElement.textContent = e.target.value;
  }
});

document.getElementById('fontFamily').addEventListener('change', (e) => {
  if (selectedTextElement) {
    selectedTextElement.style.fontFamily = e.target.value;
  }
});

document.getElementById('fontSize').addEventListener('input', (e) => {
  if (selectedTextElement) {
    selectedTextElement.style.fontSize = e.target.value + 'px';
  }
});

document.getElementById('textColor').addEventListener('input', (e) => {
  if (selectedTextElement) {
    selectedTextElement.style.color = e.target.value;
  }
});

document.getElementById('textAlign').addEventListener('change', (e) => {
  if (selectedTextElement) {
    selectedTextElement.style.textAlign = e.target.value;
  }
});

document.getElementById('lineHeight').addEventListener('input', (e) => {
  if (selectedTextElement) {
    selectedTextElement.style.lineHeight = e.target.value;
    document.getElementById('lineHeightValue').textContent = e.target.value;
  }
});

document.getElementById('startAnimation').addEventListener('change', (e) => {
  if (selectedTextElement) {
    selectedTextElement.setAttribute('data-start-animation', e.target.value);
    if (e.target.value !== 'none') {
      selectedTextElement.style.animation = `${e.target.value} 0.8s ease-out`;
    }
  }
});

document.getElementById('endAnimation').addEventListener('change', (e) => {
  if (selectedTextElement) {
    selectedTextElement.setAttribute('data-end-animation', e.target.value);
  }
});




function setupTextDrag(textElement) {
  let isDragging = false;
  let startX, startY;
  let initialLeft, initialTop;

  const startDrag = (e) => {
    if (e.target !== textElement) return;

    isDragging = true;
    textElement.classList.add('dragging');
  const touch = e.type === 'touchstart' ? e.touches[0] : e;
  const rect = textElement.getBoundingClientRect();
   const parentRect = textElement.parentElement.getBoundingClientRect();

    startX = touch.clientX;
    startY = touch.clientY;

    initialLeft = rect.left - parentRect.left;
    initialTop = rect.top - parentRect.top;

    selectText(textElement);

    e.preventDefault();
  };

  const doDrag = (e) => {
    if (!isDragging) return;

    const touch = e.type === 'touchmove' ? e.touches[0] : e;
const deltaX = touch.clientX - startX;
 const deltaY = touch.clientY - startY;

    const parent = textElement.parentElement;
    const parentRect = parent.getBoundingClientRect();
const textRect = textElement.getBoundingClientRect();

    let newLeft = initialLeft + deltaX;
    let newTop = initialTop + deltaY;

    const minLeft = 0;
const maxLeft = parentRect.width - textRect.width;
 const minTop = 0;
    const maxTop = parentRect.height - textRect.height;

newLeft = Math.max(minLeft, Math.min(maxLeft, newLeft));
newTop = Math.max(minTop, Math.min(maxTop, newTop));

    textElement.style.left = newLeft + 'px';
    textElement.style.top = newTop + 'px';
    textElement.style.transform = 'none';

    e.preventDefault();
  };

  const endDrag = () => {
    if (isDragging) {
      isDragging = false;
      textElement.classList.remove('dragging');
    }
  };

  textElement.addEventListener('mousedown', startDrag);
  document.addEventListener('mousemove', doDrag);
  document.addEventListener('mouseup', endDrag);

textElement.addEventListener('touchstart', startDrag);
 document.addEventListener('touchmove', doDrag);
  document.addEventListener('touchend', endDrag);

  textElement.addEventListener('click', (e) => {
    if (!isDragging) {
      selectText(textElement);
    }
  });
}

function rgbToHex(rgb) {
  if (!rgb || rgb === 'white') return '#ffffff';
  if (rgb.startsWith('#')) return rgb;

  const result = rgb.match(/\d+/g);
  if (!result) return '#000000';

  const r = parseInt(result[0]);
  const g = parseInt(result[1]);
  const b = parseInt(result[2]);

  return '#' + [r, g, b].map(x => {
    const hex = x.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

document.addEventListener('click', (e) => {
  const isTextOverlay = e.target.classList.contains('text-overlay');
  const isInSidebar = e.target.closest('.sidebar');

  if (!isTextOverlay && !isInSidebar) {
    deselectText();
  }
});

window.addEventListener('load', () => {
  initSwipe();

  document.querySelectorAll('.text-overlay').forEach(textElement => {
    setupTextDrag(textElement);
  });
});
