// ---------------------- LOGOUT ----------------------

function logout() {
  document.getElementById("diary-page").classList.remove("active");
  document.getElementById("login-page").classList.add("active");

  // Clear input fields on logout
  document.getElementById("username").value = "";
  document.getElementById("password").value = "";
  document.getElementById("good").value = "";
  document.getElementById("good-reason").value = "";
  document.getElementById("bad").value = "";
  document.getElementById("bad-reason").value = "";
  document.getElementById("content").value = "";
  if (document.getElementById("entries-list")) document.getElementById("entries-list").innerHTML = "";
  if (document.getElementById("partners-entries-list")) document.getElementById("partners-entries-list").innerHTML = "";
  if (document.getElementById("search-date")) document.getElementById("search-date").value = "";
  if (document.getElementById("search-text")) document.getElementById("search-text").value = "";
}

// ---------------------- TAB HANDLING ----------------------

function showTab(tabId) {
  // Hide all tab-content sections
  let tabContents = document.querySelectorAll('.tab-content');
  tabContents.forEach(tc => tc.classList.remove('active'));

  // Show selected tab
  document.getElementById(tabId).classList.add('active');

  // Hide main navigation tabs when Past Entries is shown, otherwise show them
  const mainTabs = document.getElementById('main-tabs');
  if (tabId === 'view') {
    mainTabs.style.display = 'none';
    showInnerTab('my-diary');
    loadAllDiaries();
    loadPartnerDiaries();
  } else {
    mainTabs.style.display = 'flex';
  }
}

// Inner tab logic for Past Entries
function showInnerTab(innerTabId) {
  document.getElementById('my-diary-tab').classList.remove('active');
  document.getElementById('partners-diary-tab').classList.remove('active');
  document.getElementById('my-diary-entries').classList.remove('active');
  document.getElementById('partners-diary-entries').classList.remove('active');

  if (innerTabId === 'my-diary') {
    document.getElementById('my-diary-tab').classList.add('active');
    document.getElementById('my-diary-entries').classList.add('active');
    loadAllDiaries();
  } else {
    document.getElementById('partners-diary-tab').classList.add('active');
    document.getElementById('partners-diary-entries').classList.add('active');
    loadPartnerDiaries();
  }
}

// Default load: show main tabs and My Diary inner tab
window.onload = () => {
  if (document.getElementById('main-tabs')) document.getElementById('main-tabs').style.display = 'flex';
  showInnerTab('my-diary');
};

// ---------------------- SAVE DIARY ----------------------

function saveDiary() {
  const today = new Date();
  const localDate = today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

  const formData = new FormData();
  formData.append("action", "save");
  formData.append("entry_date", localDate);
  formData.append("good", document.getElementById("good").value);
  formData.append("good_reason", document.getElementById("good-reason").value);
  formData.append("bad", document.getElementById("bad").value);
  formData.append("bad_reason", document.getElementById("bad-reason").value);
  formData.append("content", document.getElementById("content").value);

  fetch("mydiary.php", {
    method: "POST",
    body: formData,
    credentials: "include"
  })
    .then(res => res.json())
    .then(data => {
      if (data.status === "success") {
        alert("Diary saved to DB!");
      } else {
        alert("Error: " + data.message);
      }
    })
    .catch(err => {
      console.error("Save failed", err);
      alert("Could not connect to server");
    });
}

// ---------------------- LOAD SINGLE DIARY ----------------------

function loadDiary() {
  const date = document.getElementById("view-date").value;
  if (!date) {
    alert("Please select a date");
    return;
  }

  fetch(`mydiary.php?action=view&date=${encodeURIComponent(date)}`, {
    method: "GET",
    credentials: "include"
  })
    .then(res => res.json())
    .then(data => {
      if (data.status === "success") {
        const diary = data.data;
        document.getElementById("view-result").innerHTML = `
          <p><strong>Good:</strong> ${diary.good}</p>
          <p><strong>Reason:</strong> ${diary.good_reason}</p>
          <p><strong>Bad:</strong> ${diary.bad}</p>
          <p><strong>Reason:</strong> ${diary.bad_reason}</p>
          <p><strong>Diary:</strong> ${diary.content}</p>
        `;
      } else {
        document.getElementById("view-result").innerHTML = `<p>${data.message}</p>`;
      }
    })
    .catch(err => {
      console.error("View failed", err);
      document.getElementById("view-result").innerHTML = "<p>Error loading diary.</p>";
    });
}

// ---------------------- EDIT DIARY (Only Today) ----------------------

function editDiary() {
  const today = new Date();
  const localDate = today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

  fetch(`mydiary.php?action=view&date=${encodeURIComponent(localDate)}`, {
    method: "GET",
    credentials: "include"
  })
    .then(res => res.json())
    .then(data => {
      if (data.status === "success") {
        const diary = data.data;
        document.getElementById("good").value = diary.good;
        document.getElementById("good-reason").value = diary.good_reason;
        document.getElementById("bad").value = diary.bad;
        document.getElementById("bad-reason").value = diary.bad_reason;
        document.getElementById("content").value = diary.content;
        alert("You can now edit today’s diary. Make sure to save it again.");
      } else {
        alert("No diary entry exists for today.");
      }
    })
    .catch(err => {
      console.error("Edit load failed", err);
      alert("Error loading diary for edit.");
    });
}

// ---------------------- PARTNER LINKING ----------------------

function linkPartner() {
  const partnerUsername = document.getElementById("partnerUsername").value;
  if (!partnerUsername) {
    alert("Please enter a partner username");
    return;
  }

  const formData = new FormData();
  formData.append("partner_username", partnerUsername);

  fetch("set_partner.php", {
    method: "POST",
    body: formData,
    credentials: "include"
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        document.getElementById("partnerMessage").innerText = data.success;
      } else {
        document.getElementById("partnerMessage").innerText = data.error;
      }
    })
    .catch(err => {
      console.error("Link failed", err);
      document.getElementById("partnerMessage").innerText = "Error linking partner";
    });
}

// ---------------------- ANGRY MODE ----------------------

function toggleAngryMode() {
  document.body.classList.toggle("angry");
}

// ---------------------- PAST ENTRIES LIST ----------------------

// Load all personal diaries (My Diary tab)
function loadAllDiaries() {
  fetch("mydiary.php?action=list", { credentials: "include" })
    .then(res => res.json())
    .then(data => {
      if (data.status === "success") {
        renderEntries(data.entries, "entries-list");
      } else {
        document.getElementById("entries-list").innerHTML = "<p>No entries found.</p>";
      }
    })
    .catch(err => {
      console.error("Error loading all diaries", err);
      if (document.getElementById("entries-list")) {
        document.getElementById("entries-list").innerHTML = "<p>Error loading diaries.</p>";
      }
    });
}

// Load partner's diaries (Partner's Diary tab)
function loadPartnerDiaries() {
  fetch("mydiary.php?action=partner_list", { credentials: "include" })
    .then(res => res.json())
    .then(data => {
      if (data.status === "success") {
        renderEntries(data.entries, "partners-entries-list");
      } else {
        document.getElementById("partners-entries-list").innerHTML = "<p>No partner entries found.</p>";
      }
    })
    .catch(err => {
      console.error("Error loading partner diaries", err);
      if (document.getElementById("partners-entries-list")) {
        document.getElementById("partners-entries-list").innerHTML = "<p>Error loading partner diaries.</p>";
      }
    });
}

// Render entries in card format for given container
function renderEntries(entries, containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";

  if (!entries || entries.length === 0) {
    container.innerHTML = "<p>No diary entries found.</p>";
    return;
  }

  entries.forEach(entry => {
    const card = document.createElement("div");
    card.classList.add("entry-card");
    card.innerHTML = `
      <h3>${formatDate(entry.entry_date)}</h3>
      <p>${entry.content ? entry.content.substring(0, 120) : ''}...</p>
    `;
    container.appendChild(card);
  });
}

// Filter by date or text (My Diary tab only)
function filterEntries() {
  const date = document.getElementById("search-date").value;
  const text = document.getElementById("search-text").value.toLowerCase();

  fetch("mydiary.php?action=list", { credentials: "include" })
    .then(res => res.json())
    .then(data => {
      if (data.status === "success") {
        let filtered = data.entries;

        if (date) {
          filtered = filtered.filter(e => e.entry_date === date);
        }
        if (text) {
          filtered = filtered.filter(e =>
            (e.content && e.content.toLowerCase().includes(text)) ||
            (e.good && e.good.toLowerCase().includes(text)) ||
            (e.bad && e.bad.toLowerCase().includes(text))
          );
        }

        renderEntries(filtered, "entries-list");
      }
    })
    .catch(err => console.error("Filter failed", err));
}

// Format date nicely
function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}
