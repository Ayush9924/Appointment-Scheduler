const { User } = require('../models');

// Get current user profile
const getCurrentUser = async (req, res) => {
  try {
    // Remove password from response
    const userResponse = { ...req.user.toJSON() };
    delete userResponse.password;
    
    res.json({ user: userResponse });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error fetching user data' });
  }
};

// Get all admin users
const getAdmins = async (req, res) => {
  try {
    const admins = await User.findAll({ 
      where: { role: 'admin' },
      attributes: ['id', 'name', 'email']
    });
    res.json({ admins });
  } catch (error) {
    console.error('Error fetching admins:', error);
    res.status(500).json({ message: 'Error fetching admin users' });
  }
};

module.exports = {
  getCurrentUser,
  getAdmins
};