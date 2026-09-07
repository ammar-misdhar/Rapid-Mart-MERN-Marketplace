import { useNavigate, useParams } from "react-router-dom";
import AddOrder from "../../component/customer/AddOrder";
import { useEffect, useState } from "react";
import CustomerNavbar from "../../component/customer/CustomerNavBar";
import { useContext } from "react";
import { UserContext } from "../../context/UserContext";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function PlaceOrder() {
    const apiUrl = process.env.REACT_APP_API_URL;
    const token = localStorage.getItem('token');
    const role = localStorage.getItem("userRole");
    const { userData } = useContext(UserContext);
    const { prdId } = useParams();

    const navigate = useNavigate();
    const [productData, setProductData] = useState({});

    useEffect(() => {
        getProductData();

    }, [])

    // get product data by id
    const getProductData = () => {
        fetch(apiUrl + '/product/' + prdId)
            .then((res) => {
                if (!res.ok) {
                    return null;
                }
                return res.json();
            }).then((res) => {
                if (res) {
                    setProductData(res)
                } else {
                    console.log("can't find product");
                }
            })
    }

    //place order to DB
    const prdQuantity = (e) => {
        if (!productData) return;

        if (userData != null && role === "customer") {
            //store to order collection
            fetch(apiUrl + '/order', {
                method: "POST",
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-type': 'application/json'
                },
                //customer id send via headers
                body: JSON.stringify({ productID: prdId, quantity: e.quantity, status: "Pending", address: e.address })
            }).then((res) => {
                if (!res.ok) {
                    toast.error("Can't place order!");
                } else {
                    toast.success("Order placement successfull !")
                    //calculate reduce stock
                    const reducedStock = productData.productStock - e.quantity;
                    //update stock in product collection
                    fetch(apiUrl + '/product/stock/' + prdId, {
                        method: "PATCH",
                        headers: {
                            'Content-type': 'application/json'
                        },
                        body: JSON.stringify({ productStock: reducedStock })
                    }).then((res) => {
                        if (!res.ok) {
                            console.log("Can't reduce stock")
                        } else {
                            console.log("Stock updated")
                            getProductData();
                        }
                    })
                }
            })
        } else {
            navigate(`/customer-login?redirectTo=place-order/${prdId}`)
        }


    }

    const goBack = () => {
        navigate(-1);
    }

    return (
        <>
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={true} />
            <CustomerNavbar />
            <AddOrder productData={productData}
                prdQuantity={prdQuantity}
                goBack={goBack} />
        </>
    );
}