const express = require("express");

const fs = require("fs");

const path = require("path");

const app = express();

const DATA_FILE = path.join(__dirname, "courses.json");

const PORT = 5001;

app.use(express.json());

function loadCourses() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
    return [];
  }

  try {
    const data = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error loading courses:", error);
    return [];
  }
}

function saveCourses(courses) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(courses, null, 2));
    return true;
  } catch (error) {
    console.error("Error saving courses:", error);
    return false;
  }
}

function getNextId(courses) {
  if (courses.length === 0) {
    return 1;
  }
  return Math.max(...courses.map((c) => c.id)) + 1;
}

//GET all courses

app.get("/api/courses", (req, res) => {
  try {
    const courses = loadCourses();

    res.status(200).json({
      success: true,
      count: courses.length,
      courses: courses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: `Failed to retrieve courses: ${error.message}`,
    });
  }
});

// GET specific course
// GET course statistics
app.get("/api/courses/stats", (req, res) => {
  try {
    const courses = loadCourses();

    // Start a counter object with each status at 0
    const byStatus = {
      "Not Started": 0,
      "In Progress": 0,
      Completed: 0,
    };

    // Loop through courses and increment the matching status count
    courses.forEach((course) => {
      byStatus[course.status]++;
    });

    res.status(200).json({
      success: true,
      total: courses.length,
      by_status: byStatus,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: `Failed to get stats: ${error.message}`,
    });
  }
});
app.get("/api/courses/:id", (req, res) => {
  try {
    const courseId = parseInt(req.params.id);

    const courses = loadCourses();

    const course = courses.find((c) => c.id === courseId);

    if (course) {
      res.status(200).json({
        success: true,
        course: course,
      });
    } else {
      res.status(404).json({
        success: false,
        error: `Course with DI ${courseId} not found`,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: `Failed to retrieve course: ${error.message}`,
    });
  }
});

// POST new course
app.post("/api/courses", (req, res) => {
  try {
    // The JSON data the client sent in the request body
    const data = req.body;

    if (!data || Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        error: "No data provided",
      });
    }

    // Check that all required fields were sent
    const requiredFields = ["name", "description", "target_date", "status"];
    const missingFields = requiredFields.filter((field) => !data[field]);

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        error: `Missing required fields: ${missingFields.join(", ")}`,
      });
    }

    // Check that status is one of the allowed values
    const validStatuses = ["Not Started", "In Progress", "Completed"];
    if (!validStatuses.includes(data.status)) {
      return res.status(400).json({
        success: false,
        error: `Status must be one of: ${validStatuses.join(", ")}`,
      });
    }

    const courses = loadCourses();

    // Build the new course object
    const newCourse = {
      id: getNextId(courses),
      name: data.name,
      description: data.description,
      target_date: data.target_date,
      status: data.status,
      created_at: new Date().toISOString().replace("T", " ").substring(0, 19),
    };

    courses.push(newCourse);

    if (saveCourses(courses)) {
      res.status(201).json({
        success: true,
        message: "Course added successfully",
        course: newCourse,
      });
    } else {
      res.status(500).json({
        success: false,
        error: "Failed to save course",
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: `Failed to add course: ${error.message}`,
    });
  }
});

// PUT update course
app.put("/api/courses/:id", (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    const data = req.body;

    if (!data || Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        error: "No data provided",
      });
    }

    const courses = loadCourses();

    // findIndex gives us the position in the array, not just the item
    const courseIndex = courses.findIndex((c) => c.id === courseId);

    if (courseIndex === -1) {
      return res.status(404).json({
        success: false,
        error: `Course with ID ${courseId} not found`,
      });
    }

    // Only validate status if the client is actually trying to change it
    if (data.status) {
      const validStatuses = ["Not Started", "In Progress", "Completed"];
      if (!validStatuses.includes(data.status)) {
        return res.status(400).json({
          success: false,
          error: `Status must be one of: ${validStatuses.join(", ")}`,
        });
      }
    }

    // Update only the fields that were sent (partial update)
    const course = courses[courseIndex];
    if (data.name) course.name = data.name;
    if (data.description) course.description = data.description;
    if (data.target_date) course.target_date = data.target_date;
    if (data.status) course.status = data.status;

    courses[courseIndex] = course;

    if (saveCourses(courses)) {
      res.status(200).json({
        success: true,
        message: "Course updated successfully",
        course: course,
      });
    } else {
      res.status(500).json({
        success: false,
        error: "Failed to save changes",
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: `Failed to update course: ${error.message}`,
    });
  }
});
// DELETE course
app.delete("/api/courses/:id", (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    const courses = loadCourses();
    const courseIndex = courses.findIndex((c) => c.id === courseId);

    if (courseIndex === -1) {
      return res.status(404).json({
        success: false,
        error: `Course with ID ${courseId} not found`,
      });
    }

    // splice removes 1 item at courseIndex and returns it in an array
    const deletedCourse = courses.splice(courseIndex, 1)[0];

    if (saveCourses(courses)) {
      res.status(200).json({
        success: true,
        message: "Course deleted successfully",
        deleted_course: deletedCourse,
      });
    } else {
      res.status(500).json({
        success: false,
        error: "Failed to save changes",
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: `Failed to delete course: ${error.message}`,
    });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log("=".repeat(20));
  console.log("CodeCraftHub API is starting...");
  console.log("=".repeat(20));
  console.log(`Data will be stored in: ${path.resolve(DATA_FILE)}`);
  console.log(`API is available at: http://localhost:${PORT}`);
  console.log("=".repeat(20));
  console.log("\nPress CTRL+C to stop the server\n");
});
