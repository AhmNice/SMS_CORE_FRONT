# System Context Diagram — School Management System (SMS)

This document captures key system context questions and structured answers to help design a system context diagram for the SMS project.

---

# 1. Who Uses the System?

## Primary Users

* School Administrators
* Teachers
* Students

## Secondary Users (Future Scope)

* Parents / Guardians

---

# 2. What Problem Does the System Solve?

The system helps schools manage academic records, student results, and administrative operations digitally while reducing manual paperwork, calculation errors, and repetitive administrative tasks.

### Simplified Statement

* The system digitizes school result management and reduces manual administrative work.

### Alternative Version

* The system improves how schools manage students, results, fees, and academic reporting in a more efficient and reliable way.

---

# 3. What Are the Main Actions in the System?

## School Administrator Actions

* Manage students (admission, updates, promotion)
* Manage teachers
* Manage classes and subjects
* Configure academic sessions and terms
* Approve and publish results
* Generate reports (results, broadsheets, etc.)
* Manage result checking PINs
* Record and track fee payments

## Teacher Actions

* Enter and upload student scores
* Manage attendance
* View assigned classes and subjects
* Generate class result sheets

## Student Actions

* Login to system
* Check academic results
* Use PIN for result access
* View personal academic records

---

# 4. What Constraints Must the System Respect?

## Functional Constraints

* Each school has a separate deployment and database
* Only authorized users can access system features
* Results must be calculated accurately and consistently
* PINs must be validated before result access
* Teachers can only access assigned classes and subjects
* System must support academic sessions and terms

## Technical Constraints

* System must perform well on low-bandwidth internet connections
* Must support printable reports (PDF/print-ready views)
* Must be easy to deploy and customize per school
* Data must be securely stored in PostgreSQL
* Authentication and role-based access control must be enforced

## Business Constraints

* MVP must remain lightweight and simple
* Focus only on private secondary school workflows
* Avoid overengineering and unnecessary features in early stage

---

# System Context Summary (For Diagram)

## External Actors

* School Administrator
* Teacher
* Student

## System

* School Management System (SMS)

## Key Interactions

* Student result checking (with PIN validation)
* Teacher score submission
* Admin management of students, classes, and results
* Report and document generation
* Fee record management

---

This document serves as the foundation for building a system context diagram for the SMS platform.
