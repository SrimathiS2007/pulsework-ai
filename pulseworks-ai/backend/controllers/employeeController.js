const Employee = require("../models/employee");
//Get all employees
const getEmployees = (req, res) => {
  Employee.find()
    .then((employees) => {
      res.json(employees);
    })
    .catch((error) => {
      console.error("Error fetching employees:", error);
      res.status(500).json({ error: "Internal server error" });
    });
};
//Get employee by ID
const getEmployeeById = (req, res) => {
  const { id } = req.params;
  Employee.findById(id)
    .then((employee) => {
      if (!employee) {
        return res.status(404).json({ error: "Employee not found" });
      }
      res.json(employee);
    })
    .catch((error) => {
      console.error("Error fetching employee:", error);
      res.status(500).json({ error: "Internal server error" });
    });
};
//Create a new employee
const createEmployee = (req, res) => {
  const { name, email } = req.body;
  const newEmployee = new Employee({ name, email });
  newEmployee
    .save()
    .then((employee) => {
      res.status(201).json(employee);
    })
    .catch((error) => {
      console.error("Error creating employee:", error);
      res.status(500).json({ error: "Internal server error" });
    });
};
//update an employee
const updateEmployee = (req, res) => {
  const { id } = req.params;
  const { name, email } = req.body;
  Employee.findByIdAndUpdate(id, { name, email }, { new: true })
    .then((employee) => {
      if (!employee) {
        return res.status(404).json({ error: "Employee not found" });
      }
      res.json(employee);
    })
    .catch((error) => {
      console.error("Error updating employee:", error);
      res.status(500).json({ error: "Internal server error" });
    });
};
//delete an employee
const deleteEmployee = (req, res) => {
  const { id } = req.params;
  Employee.findByIdAndDelete(id)
    .then((employee) => {
      if (!employee) {
        return res.status(404).json({ error: "Employee not found" });
      }
      res.json(employee);
    })
    .catch((error) => {
      console.error("Error deleting employee:", error);
      res.status(500).json({ error: "Internal server error" });
    });
};
module.exports = {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeById,
};