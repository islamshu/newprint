let slugs = [];
let images = [];
let titles = [];
let Prices = [];

let productsFetshingSlug = localStorage.getItem('productsFetshingSlug');
console.log('your data is selected slug is  : ', productsFetshingSlug);
fetchslugs();
document.addEventListener('DOMContentLoaded', function() {
    // إغلاق أي Loader قد يكون ظاهراً عند الرجوع
    const loader = document.querySelector('.customize-loader');
    loader.classList.remove('active');

    // إضافة event listener لحدث beforeunload
    window.addEventListener('beforeunload', function() {
        loader.classList.add('active');
    });
});
async function createPanel() {
    console.log('the slugs are: ', slugs);
    console.log('the titles are: ', titles);
    console.log('your data is: ', images);
    console.log('your data is prices : ', Prices);

    let container = document.querySelector('main');
    container.innerHTML = '';
    console.log(container);

    slugs.forEach((slug, index) => {
        let price = parseFloat(parseFloat(Prices[index]) + 50)
        let panel = document.createElement('div');
        panel.className = 'card animate__animated animate__fadeInUp';
        panel.style.animationDelay = `${index * 0.1}s`;
        panel.id = `panel-${index}`;

        // Add product image
        let imgContainer = document.createElement('div');
        imgContainer.className = 'card-image-container';

        let img = document.createElement('img');
        img.src = images[index];
        img.alt = titles[index];
        img.classList.add('product-image');
        imgContainer.appendChild(img);



        panel.appendChild(imgContainer);

        // Create product info container
        let infoContainer = document.createElement('div');
        infoContainer.className = 'card-content';

        // Add product title
        let title = document.createElement('h3');
        title.className = 'product-title';
        title.innerText = titles[index];
        infoContainer.appendChild(title);

        // Add price
        let priceElement = document.createElement('div');
        priceElement.className = 'price-container';

        let currentPrice = document.createElement('span');
        currentPrice.className = 'current-price';
        currentPrice.innerText = `${Prices[index]} SAR`;
        priceElement.appendChild(currentPrice);

        /* Uncomment if you want to show original price
        let originalPrice = document.createElement('span');
        originalPrice.className = 'original-price';
        originalPrice.innerText = `${price} SAR`;
        priceElement.appendChild(originalPrice);
        */

        infoContainer.appendChild(priceElement);

        // Add rating stars (optional)
        let rating = document.createElement('div');
        rating.className = 'rating';
        rating.innerHTML = `
            <i class="fas fa-star"></i>
            <i class="fas fa-star"></i>
            <i class="fas fa-star"></i>
            <i class="fas fa-star"></i>
            <i class="far fa-star"></i>
            <span class="reviews">(24)</span>
        `;
        infoContainer.appendChild(rating);

        // Add customize button
        let button = document.createElement('button');
        button.className = 'customize-btn';
        button.innerHTML = `
            Customize Now 
            <i class="fas fa-arrow-right"></i>
        `;

        button.addEventListener('click', async(e) => {
            e.stopPropagation();

            const loader = document.querySelector('.customize-loader');
            loader.classList.add('active');

            try {
                // إضافة حالة للسجل التاريخي
                window.history.pushState({ showLoader: true }, '');

                localStorage.setItem('selectedSlug', slug);
                localStorage.setItem('wearHouseImage', images[index]);
                localStorage.setItem('wearHouseTitle', titles[index]);

                await setGuidnessImages(`https://custmize.digitalgo.net/api/single-external-product/${slug}`, slug);
            } catch (error) {
                loader.classList.remove('active');
                console.error("Error:", error);
            }
        });

        // التعامل مع حدث popstate (عند الرجوع)
        window.addEventListener('popstate', function(event) {
            const loader = document.querySelector('.customize-loader');
            loader.classList.remove('active');
        });

        infoContainer.appendChild(button);
        panel.appendChild(infoContainer);
        container.appendChild(panel);
    });

    document.getElementById("home-logo").addEventListener("click", function(event) {
        if (event.target === event.currentTarget) {
            window.location.href = "index.html"; // Replace with your desired URL
        }
    });



    console.log('panel created successfully');
}
async function fetchslugs() {
    const response = await fetch(`${productsFetshingSlug}`, {
        method: 'GET', // or 'POST' if needed
        headers: {
            'Accept-Language': 'en'
        }
    });
    const data = await response.json();
    console.log('wearhouse data is ', data);

    if (data.success) {
        let products = data.data;
        console.log('products are ', products);
        products.forEach(product => {
            slugs.push(product.id);
            images.push(product.image);
            titles.push(product.title);
            Prices.push(product.price);
        });
    }

    /* await fetchFrontImages(); */
    await createPanel();

}

async function setGuidnessImages(apiUrl, slug) {
    const loader = document.querySelector('.customize-loader');
    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();

        if (data.success) {
            const guidness_pictures = data.data.Guiding_pictures;
            localStorage.setItem('guidness_pictures', JSON.stringify(guidness_pictures));

            // إيقاف الـLoader قبل الانتقال
            loader.classList.remove('active');

            // استخدام replaceState لمنع إضافة صفحة جديدة للسجل
            window.history.replaceState(null, '', window.location.href);

            window.location.href = `wearHouseCustomize.html?id=${encodeURIComponent(slug)}`;
        } else {
            loader.classList.remove('active');
            console.error("Error while fetching data");
        }
    } catch (error) {
        loader.classList.remove('active');
        console.error("Error fetching data from API:", error);
    }
}