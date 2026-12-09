
const PROVINCE_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQXXPj9SP33aRphn3Jck6ipMewLmp6tZn2b8IZIdBDs3G6H5GhmVbNBCZ6KnejS_RTzqrIZV7D4E7Aq/pub?gid=0&single=true&output=csv";
const ATTRACTION_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQXXPj9SP33aRphn3Jck6ipMewLmp6tZn2b8IZIdBDs3G6H5GhmVbNBCZ6KnejS_RTzqrIZV7D4E7Aq/pub?gid=1295463991&single=true&output=csv";

const provinceList = document.getElementById("provinceList");
const attractionView = document.getElementById("attractionView");
const provinceHeading = document.getElementById("provinceHeading");
const attractionList = document.getElementById("attractionList");
const backBtn = document.getElementById("backBtn");
const exploreBtn = document.getElementById("exploreBtn");

let provinces = [];
let attractions = [];
let selectedProvince = null;

const detailView = document.createElement("section");
detailView.id = "detailView";
detailView.hidden = true;
attractionView.insertAdjacentElement("afterend", detailView);

function parseCSV(text) {
    const rows = [];
    let row = [];
    let value = "";
    let insideQuotes = false;

    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const next = text[i + 1];

        if (char === '"' && insideQuotes && next === '"') {
            value += '"';
            i++;
        } else if (char === '"') {
            insideQuotes = !insideQuotes;
        } else if (char === "," && !insideQuotes) {
            row.push(value);
            value = "";
        } else if ((char === "\n" || char === "\r") && !insideQuotes) {
            if (char === "\r" && next === "\n") i++;
            row.push(value);
            if (row.some(cell => cell.trim() !== "")) rows.push(row);
            row = [];
            value = "";
        } else {
            value += char;
        }
    }

    row.push(value);
    if (row.some(cell => cell.trim() !== "")) rows.push(row);

    const headers = rows.shift().map(header => header.trim());
    return rows.map(row => {
        const item = {};
        headers.forEach((header, index) => {
            item[header] = (row[index] || "").trim();
        });
        return item;
    });
}

// หน้า 2: จังหวัดภาคใต้
function showProvinces() {
    provinceList.innerHTML = "";
    provinceList.hidden = false;
    attractionView.hidden = true;
    detailView.hidden = true;

    provinces.forEach(province => {
        const card = document.createElement("div");
        card.className = "province-card";

        const name = document.createElement("h3");
        name.textContent = province.Province_Name;

        const description = document.createElement("p");
        description.textContent = province.Province_Description || "";

        card.append(name, description);
        card.addEventListener("click", () => showAttractions(province));
        provinceList.appendChild(card);
    });
}

// หน้า 3: รายการสถานที่ท่องเที่ยว
function showAttractions(province) {
    selectedProvince = province;
    provinceList.hidden = true;
    detailView.hidden = true;
    attractionView.hidden = false;
    provinceHeading.textContent =
        "สถานที่ท่องเที่ยวจังหวัด" + province.Province_Name;
    attractionList.innerHTML = "";

    const places = attractions.filter(place =>
        place.Province_ID === province.Province_ID
    );

    if (places.length === 0) {
        attractionList.textContent = "ยังไม่มีข้อมูลสถานที่ท่องเที่ยว";
        return;
    }

    places.forEach(place => {
        const card = document.createElement("div");
        card.className = "attraction-card";

        if (place.Image) {
            const image = document.createElement("img");
            image.src = place.Image;
            image.alt = place.Attraction_Name;
            image.loading = "lazy";
            image.onerror = () => image.style.display = "none";
            card.appendChild(image);
        }

        const name = document.createElement("h3");
        name.textContent = place.Attraction_Name;

        const summary = document.createElement("p");
        summary.textContent = place.Summary || "";

        const button = document.createElement("button");
        button.textContent = "ดูรายละเอียด";
        button.addEventListener("click", () => showPlaceDetail(place));

        card.append(name, summary, button);
        attractionList.appendChild(card);
    });
}

// หน้า 4: รายละเอียดสถานที่ พร้อมรูปใหญ่
function showPlaceDetail(place) {
    provinceList.hidden = true;
    attractionView.hidden = true;
    detailView.hidden = false;
    detailView.innerHTML = "";

    const container = document.createElement("div");
    container.className = "detail-container";

    const backButton = document.createElement("button");
    backButton.textContent = "← กลับไปหน้าสถานที่ท่องเที่ยว";
    backButton.addEventListener("click", () => showAttractions(selectedProvince));
    container.appendChild(backButton);

    const title = document.createElement("h2");
    title.textContent = place.Attraction_Name;
    container.appendChild(title);

    const provinceName = document.createElement("p");
    provinceName.textContent = "จังหวัด" + (selectedProvince?.Province_Name || "");
    container.appendChild(provinceName);

    if (place.Image) {
        const image = document.createElement("img");
        image.src = place.Image;
        image.alt = place.Attraction_Name;
        image.loading = "lazy";
        image.style.width = "100%";
        image.style.height = "420px";
        image.style.objectFit = "cover";
        image.style.borderRadius = "16px";
        image.style.display = "block";
        image.style.margin = "20px 0";
        image.onerror = () => image.style.display = "none";
        container.appendChild(image);
    }

    const descriptionTitle = document.createElement("h3");
    descriptionTitle.textContent = "รายละเอียดสถานที่";

    const description = document.createElement("p");
    description.textContent =
        place.Description || place.Summary || "ยังไม่มีรายละเอียด";
    container.append(descriptionTitle, description);

    const timeTitle = document.createElement("h3");
    timeTitle.textContent = "เวลาเข้าชมที่แนะนำ";

    const time = document.createElement("p");
    time.textContent = (place.Opening_Hours || "ไม่ระบุ") +
        " - " + (place.Closing_Hours || "ไม่ระบุ");

    const note = document.createElement("small");
    note.textContent =
        "เวลาเป็นข้อมูลแนะนำ โปรดตรวจสอบเวลาให้บริการจริงกับสถานที่ก่อนเดินทาง";
    container.append(timeTitle, time, note);

    if (place.Map_URL && /^https?:\/\//i.test(place.Map_URL)) {
        const mapTitle = document.createElement("h3");
        mapTitle.textContent = "แผนที่การเดินทาง";

        const mapLink = document.createElement("a");
        mapLink.href = place.Map_URL;
        mapLink.target = "_blank";
        mapLink.rel = "noopener noreferrer";
        mapLink.textContent = "เปิด Google Maps";
        container.append(mapTitle, mapLink);
    }

    detailView.appendChild(container);
}

// ปุ่มกลับจากหน้า 3 ไปหน้า 2
backBtn.addEventListener("click", showProvinces);

// ปุ่มสำรวจสถานที่จากหน้าแรก
exploreBtn.addEventListener("click", () => {
    document.getElementById("provinces").scrollIntoView({
        behavior: "smooth"
    });
});

// โหลดข้อมูลจาก Google Sheets
async function loadData() {
    try {
        const [provinceResponse, attractionResponse] = await Promise.all([
            fetch(PROVINCE_URL),
            fetch(ATTRACTION_URL)
        ]);

        if (!provinceResponse.ok || !attractionResponse.ok) {
            throw new Error("ไม่สามารถโหลดข้อมูลจาก Google Sheets ได้");
        }

        const provinceCSV = await provinceResponse.text();
        const attractionCSV = await attractionResponse.text();

        provinces = parseCSV(provinceCSV);
        attractions = parseCSV(attractionCSV);
        showProvinces();
    } catch (error) {
        console.error(error);
        provinceList.textContent =
            "โหลดข้อมูลไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตและลิงก์ Google Sheets";
    }
}

loadData();
