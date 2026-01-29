document.addEventListener('DOMContentLoaded', function() {
    // Initialize variables
    let areas = [];
    let selectedArea = null;
    const bookingModal = new bootstrap.Modal(document.getElementById('bookingModal'));
    const successModal = new bootstrap.Modal(document.getElementById('successModal'));
    const areaDetailsModal = new bootstrap.Modal(document.getElementById('areaDetailsModal'));

    // Get form elements
    const bookingForm = document.getElementById('bookingForm');
    const areaSelect = document.getElementById('area-select');
    const peopleInput = document.getElementById('people');
    const checkinInput = document.getElementById('checkin');
    const checkoutInput = document.getElementById('checkout');
    const areaList = document.getElementById('area-list');

    // Set minimum date to today
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    checkinInput.min = today.toISOString().split('T')[0];
    checkinInput.value = today.toISOString().split('T')[0];
    
    checkoutInput.min = tomorrow.toISOString().split('T')[0];
    checkoutInput.value = tomorrow.toISOString().split('T')[0];

    // Area positions on the map (random positions)
    const areaPositions = [
        { top: '15%', left: '20%' },
        { top: '25%', left: '35%' },
        { top: '20%', left: '50%' },
        { top: '30%', left: '65%' },
        { top: '35%', left: '80%' },
        { top: '55%', left: '25%' },
        { top: '60%', left: '45%' },
        { top: '65%', left: '60%' },
        { top: '70%', left: '75%' },
        { top: '80%', left: '50%' }
    ];

    // Load areas from XML
    fetch('areas.xml')
        .then(response => response.text())
        .then(str => new DOMParser().parseFromString(str, 'text/xml'))
        .then(data => {
            const areaElements = data.getElementsByTagName('area');
            const mapAreas = document.getElementById('map-areas');
            
            for (let i = 0; i < areaElements.length; i++) {
                const element = areaElements[i];
                const area = {
                    id: element.getAttribute('id'),
                    name: element.getElementsByTagName('name')[0].textContent,
                    capacity: parseInt(element.getElementsByTagName('capacity')[0].textContent),
                    price: parseFloat(element.getElementsByTagName('price')[0].textContent),
                    booked: element.getElementsByTagName('booked')[0].textContent === 'true',
                    image: element.getElementsByTagName('image')[0].textContent,
                    description: element.getElementsByTagName('description')[0].textContent
                };
                areas.push(area);
                
                // Add to dropdown
                const option = document.createElement('option');
                option.value = area.id;
                option.textContent = `${area.name} (Capacity: ${area.capacity}, $${area.price}/day)`;
                if (area.booked) {
                    option.disabled = true;
                    option.textContent += ' - BOOKED';
                }
                areaSelect.appendChild(option);

                // Create area box on map
                const areaBox = document.createElement('div');
                areaBox.className = `area-box ${area.booked ? 'booked' : 'available'}`;
                areaBox.dataset.areaId = area.id;
                areaBox.style.top = areaPositions[i].top;
                areaBox.style.left = areaPositions[i].left;
                areaBox.innerHTML = `
                    <div class="area-name">${area.name}</div>
                    <div class="area-capacity">${area.capacity} people</div>
                `;

                // Add click event
                areaBox.addEventListener('click', () => showAreaDetails(area));
                mapAreas.appendChild(areaBox);
            }
        })
        .catch(error => console.error('Error loading areas:', error));

    // Show area details in modal
    function showAreaDetails(area) {
        if (area.booked) {
            showNotification('This area is already booked', 'error');
            return;
        }

        document.querySelector('.area-details').innerHTML = `
            <img src="images/${area.image}" alt="${area.name}" 
                 onerror="this.src='images/placeholder.jpg'">
            <h4>${area.name}</h4>
            <div class="status ${area.booked ? 'booked' : 'available'}">
                ${area.booked ? 'Currently Booked' : 'Available for Booking'}
            </div>
            <p>${area.description}</p>
            <div class="price">$${area.price} per day</div>
            <p><i class="fas fa-users"></i> Maximum Capacity: ${area.capacity} people</p>
        `;

        selectedArea = area;
        areaDetailsModal.show();
    }

    // Select area from modal
    window.selectArea = function() {
        if (!selectedArea) return;

        // Update dropdown
        areaSelect.value = selectedArea.id;
        
        // Update selected area details in form
        updateSelectedArea(selectedArea);
        
        // Close modal
        areaDetailsModal.hide();
    };

    // Update selected area details
    function updateSelectedArea(area) {
        document.getElementById('selected-area-name').textContent = area.name;
        document.getElementById('selected-area-capacity').textContent = `${area.capacity} people`;
        document.getElementById('selected-area-status').textContent = area.booked ? 'Booked' : 'Available';
        document.getElementById('selected-area-status').className = area.booked ? 'text-danger' : 'text-success';
        document.getElementById('selected-area-price').textContent = `$${area.price}`;
        document.getElementById('selected-area-image').innerHTML = `
            <img src="images/${area.image}" alt="${area.name}" 
                 class="img-fluid rounded" 
                 onerror="this.src='images/placeholder.jpg'">
        `;

        // Update map selection
        document.querySelectorAll('.area-box').forEach(box => {
            box.classList.remove('selected');
            if (box.dataset.areaId === area.id) {
                box.classList.add('selected');
            }
        });

        calculateTotal();
    }

    // Calculate total cost and duration
    function calculateTotal() {
        const selectedArea = areas.find(area => area.id === areaSelect.value);
        if (!selectedArea) return;

        const checkin = new Date(checkinInput.value);
        const checkout = new Date(checkoutInput.value);
        const days = Math.ceil((checkout - checkin) / (1000 * 60 * 60 * 24)) + 1;
        const totalCost = selectedArea.price * days;

        document.getElementById('duration').textContent = `${days} days`;
        document.getElementById('total-cost').textContent = `$${totalCost}`;
    }

    // Handle date changes
    checkinInput.addEventListener('change', handleDateChange);
    checkoutInput.addEventListener('change', handleDateChange);

    function handleDateChange() {
        const checkin = new Date(checkinInput.value);
        const checkout = new Date(checkoutInput.value);
        
        // Validate dates
        if (checkin < today) {
            checkinInput.value = today.toISOString().split('T')[0];
            showNotification('Check-in date cannot be in the past', 'error');
            return;
        }
        
        if (checkout <= checkin) {
            const nextDay = new Date(checkin);
            nextDay.setDate(nextDay.getDate() + 1);
            checkoutInput.value = nextDay.toISOString().split('T')[0];
            showNotification('Check-out date must be after check-in date', 'error');
            return;
        }

        calculateTotal();
    }

    // Handle form submission
    bookingForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const selectedArea = areas.find(area => area.id === areaSelect.value);
        if (!selectedArea) {
            showNotification('Please select an area', 'error');
            return;
        }

        const people = parseInt(peopleInput.value);
        if (people > selectedArea.capacity) {
            showNotification(`Maximum capacity for ${selectedArea.name} is ${selectedArea.capacity} people`, 'error');
            return;
        }

        const checkin = new Date(checkinInput.value);
        const checkout = new Date(checkoutInput.value);
        const days = Math.ceil((checkout - checkin) / (1000 * 60 * 60 * 24)) + 1;
        const totalCost = selectedArea.price * days;

        // Show booking summary
        document.querySelector('.booking-summary').innerHTML = `
            <h6>Booking Summary</h6>
            <p><span>Area:</span> <span>${selectedArea.name}</span></p>
            <p><span>Check-in:</span> <span>${checkin.toLocaleDateString()}</span></p>
            <p><span>Check-out:</span> <span>${checkout.toLocaleDateString()}</span></p>
            <p><span>Number of people:</span> <span>${people}</span></p>
            <p><span>Duration:</span> <span>${days} days</span></p>
            <p class="total"><span>Total Cost:</span> <span>$${totalCost}</span></p>
        `;

        bookingModal.show();
    });

    // Handle booking confirmation
    window.confirmBooking = function() {
        const selectedArea = areas.find(area => area.id === areaSelect.value);
        if (!selectedArea) return;

        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const checkin = new Date(checkinInput.value);
        const checkout = new Date(checkoutInput.value);
        const people = parseInt(peopleInput.value);
        const days = Math.ceil((checkout - checkin) / (1000 * 60 * 60 * 24)) + 1;
        const totalCost = selectedArea.price * days;

        // Generate booking reference
        const bookingRef = 'PK-' + Math.random().toString(36).substring(2, 8).toUpperCase();

        // Update confirmation details
        document.querySelector('.booking-confirmation').innerHTML = `
            <h6>Booking Details</h6>
            <p><strong>Reference:</strong> ${bookingRef}</p>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Phone:</strong> ${phone}</p>
            <p><strong>Area:</strong> ${selectedArea.name}</p>
            <p><strong>Check-in:</strong> ${checkin.toLocaleDateString()}</p>
            <p><strong>Check-out:</strong> ${checkout.toLocaleDateString()}</p>
            <p><strong>Number of people:</strong> ${people}</p>
            <p><strong>Duration:</strong> ${days} days</p>
            <p><strong>Total Cost:</strong> $${totalCost}</p>
            <div class="booking-reference mt-3">Booking Reference: ${bookingRef}</div>
        `;

        // Mark area as booked
        selectedArea.booked = true;
        const option = areaSelect.querySelector(`option[value="${selectedArea.id}"]`);
        if (option) {
            option.disabled = true;
            option.textContent += ' - BOOKED';
        }

        const areaBox = document.querySelector(`.area-box[data-area-id="${selectedArea.id}"]`);
        if (areaBox) {
            areaBox.classList.remove('available', 'selected');
            areaBox.classList.add('booked');
        }

        // Close booking modal and show success modal
        bookingModal.hide();
        successModal.show();

        // Reset form
        bookingForm.reset();
        resetSelectedArea();
    };

    // Reset selected area
    function resetSelectedArea() {
        document.getElementById('selected-area-name').textContent = 'None';
        document.getElementById('selected-area-capacity').textContent = '-';
        document.getElementById('selected-area-status').textContent = '-';
        document.getElementById('selected-area-price').textContent = '$0';
        document.getElementById('selected-area-image').innerHTML = `
            <img src="images/placeholder.jpg" alt="No area selected" 
                 class="img-fluid rounded">
        `;
        document.getElementById('total-cost').textContent = '$0';
        document.getElementById('duration').textContent = '0 days';
        
        document.querySelectorAll('.area-box').forEach(box => box.classList.remove('selected'));
    }

    // Show notification
    function showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `alert alert-${type === 'error' ? 'danger' : 'success'} position-fixed top-0 end-0 m-3`;
        notification.style.zIndex = '9999';
        notification.innerHTML = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
});