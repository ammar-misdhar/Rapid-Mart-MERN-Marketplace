const weightPrice = [
    { weight: 250, price: 200 },
    { weight: 500, price: 250 },
    { weight: 1000, price: 350 },
    { weight: 2000, price: 400 },
    { weight: 3000, price: 450 },
    { weight: 4000, price: 500 },
    { weight: 5000, price: 550 },
    { weight: 6000, price: 600 },
    { weight: 7000, price: 650 },
    { weight: 8000, price: 700 },
    { weight: 9000, price: 750 },
    { weight: 10000, price: 800 },
    { weight: 15000, price: 850 },
    { weight: 20000, price: 1100 },
    { weight: 25000, price: 1600 },
    { weight: 30000, price: 2100 },
    { weight: 35000, price: 2600 },
    { weight: 40000, price: 3100 }
];

const calculateCommission = (amount) => {
    let commission = 0;

    commission += Math.ceil(Math.min(amount, 2000) / 100) * 2;

    if (amount > 2000) {
        commission += Math.ceil(Math.min(amount - 2000, 8000) / 2000) * 10;
    }
    if (amount > 10000) {
        commission += Math.ceil(Math.min(amount - 10000, 40000) / 40000) * 50;
    }
    if (amount > 50000) {
        commission += Math.ceil((amount - 50000) / 50000) * 100;
    }
    return commission;
};

// product must come from the DB, never from the client
export const calculateTotals = (product, quantity) => {
    const price = Number(product.sellingPrice);
    const weight = Number(product.productWeight) || 0;
    const subTotal = price * quantity;

    // empty courier = free delivery
    if (!product.courierService) {
        return { subTotal, deliveryCharge: 0, total: subTotal, parcelWeight: 0 };
    }

    if (product.courierService !== "SL Post Courier") {
        throw new Error(`Unsupported courier: ${product.courierService}`);
    }

    if (!weight) {
        throw new Error("Product weight is missing");
    }

    const parcelWeight = weight * quantity;
    const rate = weightPrice.find((r) => r.weight >= parcelWeight);
    if (!rate) throw new Error("No delivery rate for this weight");

    const serviceCharge = 50;
    const deliveryCharge = rate.price + serviceCharge + calculateCommission(subTotal);

    return { subTotal, deliveryCharge, total: subTotal + deliveryCharge, parcelWeight };
};