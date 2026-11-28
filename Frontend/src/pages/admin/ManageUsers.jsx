import { useEffect, useState } from "react";
import api from "../../services/api";

const ManageUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRole, setSelectedRole] = useState("ALL");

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
        await api.put(
            `/admin/users/${userId}/suspend`,
            {},
            {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("accessToken")}`
                }
            }
        );

        alert("User suspended successfully!");

        setUsers((prevUsers) =>
            prevUsers.map((user) =>
                user._id === userId
                    ? { ...user, accountStatus: "SUSPENDED" }
                    : user
            )
        );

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

    if (selectedRole === "ALL") {
        return true;
    }

    return user.role === selectedRole;
});

    return (
    <div className="min-h-screen bg-slate-100 p-8">

        <h1 className="text-3xl font-bold text-slate-800 mb-6">
            Manage Users
        </h1>

        <div className="mb-6">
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
                        {filteredUsers.map((user) => (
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

    </div>
);
};

export default ManageUsers;