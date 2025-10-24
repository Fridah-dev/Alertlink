// JS for AlertLink Interactivity
document.addEventListener("DOMContentLoaded", () => {
    console.log("✅ AlertLink JS Loaded");
  
    // Optional welcome toast
    const toast = document.createElement("div");
    toast.innerHTML = `
      <div class="toast align-items-center text-bg-success border-0 position-fixed bottom-0 end-0 m-3" role="alert">
        <div class="d-flex">
          <div class="toast-body">
            Welcome to AlertLink — stay alert, stay safe!
          </div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
      </div>`;
    document.body.appendChild(toast);
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
  });
  