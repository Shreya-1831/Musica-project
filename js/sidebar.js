// Get initial sidebar state from localStorage or use default
const getSidebarState = () => {
  const savedState = localStorage.getItem('sidebarState');
  return savedState ? JSON.parse(savedState) : { collapsed: false };
};

export function initializeSidebar() {
  const sidebar = document.querySelector('.sidebar');
  const mainContent = document.querySelector('.main-content');
  const toggleBtn = document.querySelector('.toggle-sidebar');
  const hamburgerMenu = document.createElement('button');

  // Set initial state
  const sidebarState = getSidebarState();
  if (sidebarState.collapsed) {
    sidebar.classList.add('collapsed');
    mainContent.classList.add('expanded');
  }

  // Create hamburger menu
  hamburgerMenu.className = 'hamburger-menu';
  hamburgerMenu.innerHTML = '<i class="bi bi-list"></i>';
  document.body.appendChild(hamburgerMenu);

  // Toggle sidebar on hamburger menu click
  hamburgerMenu.addEventListener('click', () => {
    sidebar.classList.toggle('show');
  });

  // Toggle sidebar collapse
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
      mainContent.classList.toggle('expanded');
      
      // Save state to localStorage
      localStorage.setItem('sidebarState', JSON.stringify({
        collapsed: sidebar.classList.contains('collapsed')
      }));
    });
  }

  // Close sidebar when clicking outside on mobile
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 991.98 && 
        !sidebar.contains(e.target) && 
        !hamburgerMenu.contains(e.target) && 
        sidebar.classList.contains('show')) {
      sidebar.classList.remove('show');
    }
  });
}