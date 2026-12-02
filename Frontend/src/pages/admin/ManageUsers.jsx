import { useEffect, useState } from "react";
import api from "../../services/api";

const ManageUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRole, setSelectedRole] = useState("ALL");
    const [selectedUser, setSelectedUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const usersPerPage = 5;

    useEffect(() => {
    const fetchUsers = async () => {
        try {
            const response = await api.get("/admin/users", {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("accessToken")}`
                }
            });

            setUsers(response.data.users);

        } catch (err) {
            console.error("Error fetching users:", err);
        } finally {
            setLoading(false);
        }
    };

    fetchUsers();
}, []);

const handleSuspend = async (userId) => {
    try {
        const response = await api.put(
            `/admin/users/${userId}/suspend`,
            {},
            {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("accessToken")}`
                }
            }
        );

        const updatedUser = response.data.user;

        console.log("Suspension response:", updatedUser);

        setUsers((prevUsers) =>
            prevUsers.map((user) =>
                user._id === userId
                    ? updatedUser
                    : user
            )
        );

        alert(response.data.message);

    } catch (err) {
        console.error("Error suspending user:", err);
        alert(err.response?.data?.message || "Failed to suspend user");
    }
};

const handleActivate = async (userId) => {
    try {
        await api.put(
            `/admin/users/${userId}/activate`,
            {},
            {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("accessToken")}`
                }
            }
        );

        alert("User activated successfully!");

        setUsers((prevUsers) =>
            prevUsers.map((user) =>
                user._id === userId
                    ? { ...user, accountStatus: "ACTIVE" }
                    : user
            )
        );

    } catch (err) {
        console.error("Error activating user:", err);
        alert(err.response?.data?.message || "Failed to activate user");
    }
};

const filteredUsers = users.filter((user) => {
    if (user.role === "admin") {
        return false;
    }

    const matchesRole =
        selectedRole === "ALL" || user.role === selectedRole;

    const search = searchTerm.toLowerCase();

    const matchesSearch =
        user.username?.toLowerCase().includes(search) ||
        user.email?.toLowerCase().includes(search) ||
        String(user.phone || "").includes(search);

    return matchesRole && matchesSearch;
});

const indexOfLastUser = currentPage * usersPerPage;
const indexOfFirstUser = indexOfLastUser - usersPerPage;

const currentUsers = filteredUsers.slice(
    indexOfFirstUser,
    indexOfLastUser
);

const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

    return (
    <div className="min-h-screen bg-slate-100 p-8">

        <h1 className="text-3xl font-bold text-slate-800 mb-6">
            Manage Users
        </h1>

        <button
    onClick={() => window.location.href = "/admin/dashboard"}
    className="mb-6 bg-slate-700 hover:bg-slate-800 text-white px-4 py-2 rounded-lg"
>
    ← Back to Dashboard
</button>

        <div className="mb-6">
            <div className="mb-6">
    <label className="block text-slate-700 font-medium mb-2">
        Search Users
    </label>

    <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search by username, email or phone..."
        className="border border-slate-300 rounded-lg px-4 py-2 w-full md:w-96 bg-white"
    />
</div>
    <label className="block text-slate-700 font-medium mb-2">
        Filter by Role
    </label>

    <select
        value={selectedRole}
        onChange={(e) => setSelectedRole(e.target.value)}
        className="border border-slate-300 rounded-lg px-4 py-2 bg-white"
    >
        <option value="ALL">All Users</option>
        <option value="customer">Customers</option>
        <option value="garageManager">Garage Managers</option>
    </select>
</div>

        {loading ? (
            <p>Loading users...</p>
        ) : users.length === 0 ? (
            <p className="text-slate-500">No users found.</p>
        ) : (
            <div className="bg-white rounded-xl shadow overflow-x-auto">

                <table className="w-full text-left">

                    <thead className="bg-slate-200">
                        <tr>
                            <th className="p-4">Username</th>
                            <th className="p-4">Email</th>
                            <th className="p-4">Phone</th>
                            <th className="p-4">Role</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {currentUsers.map((user) => (
                            <tr key={user._id} className="border-t">

                                <td className="p-4">
                                    {user.username}
                                </td>

                                <td className="p-4">
                                    {user.email}
                                </td>

                                <td className="p-4">
                                    {user.phone}
                                </td>

                                <td className="p-4">
                                    {user.role}
                                </td>

                                <td className="p-4">
                                    {user.accountStatus || "ACTIVE"}
                                </td>

                                <button
    onClick={() => setSelectedUser(user)}
    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded mr-2"
>
    View Details
</button>

                                <td className="p-4">
    {user.accountStatus !== "SUSPENDED" ? (
        <button
            onClick={() => handleSuspend(user._id)}
            className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded"
        >
            Suspend
        </button>
    ) : (
        <button
            onClick={() => handleActivate(user._id)}
            className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded"
        >
            Activate
        </button>
    )}
</td>

                            </tr>
                        ))}
                    </tbody>

                </table>

            </div>
        )}

        <div className="flex justify-center items-center gap-4 mt-6">

    <button
        onClick={() => setCurrentPage((prev) => prev - 1)}
        disabled={currentPage === 1}
        className="bg-slate-700 hover:bg-slate-800 disabled:bg-slate-300 text-white px-4 py-2 rounded-lg"
    >
        Previous
    </button>

    <span className="font-medium text-slate-700">
        Page {currentPage} of {totalPages || 1}
    </span>

    <button
        onClick={() => setCurrentPage((prev) => prev + 1)}
        disabled={currentPage === totalPages || totalPages === 0}
        className="bg-slate-700 hover:bg-slate-800 disabled:bg-slate-300 text-white px-4 py-2 rounded-lg"
    >
        Next
    </button>

</div>

        {selectedUser && (
    <div className="mt-8 bg-white p-6 rounded-xl shadow-lg">

        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-800">
                User Details
            </h2>

            <button
                onClick={() => setSelectedUser(null)}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
            >
                Close
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div>
                <h3 className="font-bold text-lg mb-2">
                    Personal Information
                </h3>

                <p>Username: {selectedUser.username || "N/A"}</p>
                <p>Email: {selectedUser.email || "N/A"}</p>
                <p>Phone: {selectedUser.phone || "N/A"}</p>
            </div>

            <div>
                <h3 className="font-bold text-lg mb-2">
                    Account Information
                </h3>

                <p>User ID: {selectedUser._id}</p>
                <p>Role: {selectedUser.role}</p>
                <p>Status: {selectedUser.accountStatus || "ACTIVE"}</p>
                <p>Email Verified: {selectedUser.verified ? "Yes" : "No"}</p>
                <p>
                    Joined: {selectedUser.createdAt
                        ? new Date(selectedUser.createdAt).toLocaleDateString()
                        : "N/A"}
                </p>
            </div>

        </div>
    </div>
)}

    </div>
);
};

export default ManageUsers;