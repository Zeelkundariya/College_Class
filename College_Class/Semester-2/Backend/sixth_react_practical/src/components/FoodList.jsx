import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchFood } from "../features/apiThunk/foodSlice.jsx";

export default function UserList() {
    const { data, loading, error } = useSelector((state) => state.food);

    const dispatch = useDispatch();

    // mount -> empty array dependency........
    // mount -> dependency used as dispatch runs only one time during mounting phase......

    useEffect(() => {
        dispatch(fetchFood()); // Triggers thunk
    }, [dispatch]);

    if (loading) return <p>Loading...</p>;
    if (error) return <p>Error: {error}</p>;

    return (
        <>
            <div className="holder">
                <img src={data.image} alt="food" />
            </div>
        </ >
    );
}