// One entry for each place. The last two numbers position its pin on the sketch.
const places = [
  {name: "Sea Garden", image: "sea-garden", category: "Outdoors", area: "Seafront",
   text: "Follow the flower beds towards the Pantheon, with the sea just below the trees.",
   tip: "Take a side path on the way back for a quieter walk above the beach.",
   lat: 43.203648, lon: 27.922251, x: 67, y: 47},
  {name: "Dormition Cathedral", image: "cathedral", category: "Landmark", area: "City centre",
   text: "The cathedral’s golden domes light up above the square after dark.",
   tip: "Cross the square for a photo that includes all the domes.",
   lat: 43.20525, lon: 27.90997, x: 12, y: 38},
  {name: "Roman Baths", image: "roman-baths", category: "History", area: "Greek Quarter",
   text: "Walk between the remains of the public baths of ancient Odessos.",
   tip: "Look through the arches to see how the rooms connected. Most of the site is outdoors.",
   lat: 43.20023, lon: 27.918055, x: 44, y: 74},
  {name: "Archaeological Museum", image: "museum", category: "History", area: "City centre",
   text: "Look closely at the tiny pieces of gold jewellery from the Varna Necropolis.",
   tip: "Read the burial plans beside the displays to see where each object was found.",
   lat: 43.207491, lon: 27.915723, x: 30, y: 28},
  {name: "Officers’ Beach", image: "beach", category: "Outdoors", area: "Northern seafront",
   text: "Stop for a break on the sand below the Sea Garden, north of Central Beach.",
   tip: "Visit after the park so you can finish your walk along the waterfront.",
   lat: 43.209076, lon: 27.938484, x: 90, y: 12},
  {name: "St Nicholas Lighthouse", image: "lighthouse", category: "Landmark", area: "East Breakwater",
   text: "A white tower marks the end of the breakwater between the port and the bay.",
   tip: "Look back towards the city for a wide view of the waterfront. The tower is closed to visitors.",
   lat: 43.1873, lon: 27.9218, x: 63, y: 90}
];

function get(id) {
  return document.getElementById(id);
}

const saved = JSON.parse(localStorage.getItem("varnaPlaces") || "[]");
get("count").textContent = saved.length;
const views = Number(sessionStorage.getItem("views")) + 1;
sessionStorage.setItem("views", views);
if (get("views")) get("views").textContent = views;

function mapLink(place) {
  return `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lon}`;

}

// Show three places on Home, saved places in Favourites and matches in Attractions.
const cards = get("cards");
const search = get("search");
const category = get("category");
function showPlaces() {
  cards.innerHTML = "";
  for (const place of places) {
    const favourite = saved.includes(place.name);
    if (get("index") && cards.children.length === 3) break;
    if (get("favourites") && !favourite) continue;
    if (search) {
      const words = [place.name, place.area, place.text, place.category].join(" ");
      if (!words.toLowerCase().includes(search.value.trim().toLowerCase())) continue;
      if (category.value !== "All" && category.value !== place.category) continue;
    }

    const card = document.createElement("article");
    card.innerHTML = `
      <img src="../media/images/${place.image}.jpg" alt="${place.name} in Varna">
      <small>${place.category} · ${place.area}</small>
      <h2>${place.name}</h2>
      <p>${place.text}</p>
      <p hidden>${place.tip} <a href="${mapLink(place)}">Open map</a></p>
      <div>
        <button class="details" aria-expanded="false">View details</button>
        <button class="save">${favourite ? "Remove" : "Add to favourites"}</button>
      </div>`;
    cards.appendChild(card);

    const extra = card.querySelector("[hidden]");
    const details = card.querySelector(".details");
    details.onclick = function () {
      extra.hidden = !extra.hidden;
      details.textContent = extra.hidden ? "View details" : "Hide details";
      details.setAttribute("aria-expanded", !extra.hidden);
    };

    const save = card.querySelector(".save");
    save.onclick = function () {
      const index = saved.indexOf(place.name);
      if (index === -1) saved.push(place.name);
      else saved.splice(index, 1);
      localStorage.setItem("varnaPlaces", JSON.stringify(saved));
      get("count").textContent = saved.length;
      save.textContent = index === -1 ? "Remove" : "Add to favourites";
      if (get("favourites")) showPlaces();
    };
  }
  get("notice").textContent = cards.children.length ? "" : "No places to show.";
}

if (cards) showPlaces();
if (search) {
  search.oninput = showPlaces;
  category.onchange = showPlaces;
}

// Map pins and menu use the same place number.
const choice = get("choice");
function showPin(index) {
  const place = places[index];
  choice.selectedIndex = index;
  get("tip").textContent = place.area + ". " + place.tip;
  get("street").href = mapLink(place);
  for (const pin of get("pins").children) pin.className = "";
  get("pins").children[index].className = "active";
}

if (choice) {
  places.forEach(function (place, index) {
    choice.add(new Option(place.name));
    const pin = document.createElement("button");
    pin.textContent = index + 1;
    pin.setAttribute("aria-label", pin.textContent + ". " + place.name);
    pin.style.left = place.x + "%";
    pin.style.top = place.y + "%";
    pin.onclick = function () { showPin(index); };
    get("pins").appendChild(pin);
  });
  choice.onchange = function () { showPin(choice.selectedIndex); };
  showPin(0);
}

// Check the form before opening a draft.
const form = document.querySelector("form");
if (form) {
  form.onsubmit = function (event) {
    event.preventDefault();
    get("name").value = get("name").value.trim();
    get("message").value = get("message").value.trim();
    if (!form.checkValidity()) {
      get("feedback").textContent = "Complete all fields and check your email.";
      form.querySelector(":invalid").focus();
      return;
    }
    const body = get("message").value + "\n\nFrom: " + get("name").value + "\nReply to: " + get("email").value;
    get("feedback").textContent = "Press Send in your email app to finish.";
    window.location.href = get("address").href + "?subject=Varna%20Guide&body=" + encodeURIComponent(body);
  };
}
