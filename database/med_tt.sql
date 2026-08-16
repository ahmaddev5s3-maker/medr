-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Aug 16, 2026 at 08:21 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `med_tt`
--

-- --------------------------------------------------------

--
-- Table structure for table `appointments`
--

CREATE TABLE `appointments` (
  `id` int(11) NOT NULL,
  `patient_id` int(11) NOT NULL,
  `patient_name` varchar(255) NOT NULL,
  `doctor_id` int(11) NOT NULL,
  `doctor_name` varchar(255) NOT NULL,
  `requested_date` date NOT NULL,
  `description` text DEFAULT NULL,
  `status` enum('pending','confirmed','rejected','canceled') DEFAULT 'pending',
  `confirmed_time` time DEFAULT NULL,
  `confirmed_date` date DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `appointments`
--

INSERT INTO `appointments` (`id`, `patient_id`, `patient_name`, `doctor_id`, `doctor_name`, `requested_date`, `description`, `status`, `confirmed_time`, `confirmed_date`, `created_at`, `updated_at`) VALUES
(1, 8, 'helen helen helen', 11, 'aya Ali saleh', '2026-08-12', '', 'confirmed', '21:09:00', NULL, '2026-08-11 09:23:39', '2026-08-11 09:35:46'),
(2, 8, 'helen helen helen', 11, 'aya Ali saleh', '0008-06-06', '', 'rejected', NULL, NULL, '2026-08-11 09:23:56', '2026-08-11 09:35:18'),
(3, 8, 'helen helen helen', 11, 'aya Ali saleh', '2026-08-12', '', 'pending', NULL, NULL, '2026-08-11 09:50:00', '2026-08-11 09:50:00'),
(4, 8, 'helen helen helen', 11, 'aya Ali saleh', '0008-09-08', '', 'confirmed', '16:44:00', '1908-09-07', '2026-08-11 09:50:12', '2026-08-11 10:06:25'),
(5, 8, 'helen helen helen', 12, 'aya Ali saleh', '2026-08-12', '', 'pending', NULL, NULL, '2026-08-11 11:34:22', '2026-08-11 11:34:22'),
(6, 8, 'helen helen helen', 18, 'خحخح Mark saleh', '2026-08-13', '', 'pending', NULL, NULL, '2026-08-12 10:15:14', '2026-08-12 10:15:14'),
(7, 8, 'helen helen helen', 9, 'aya Ali saleh', '2026-08-14', '', 'pending', NULL, NULL, '2026-08-13 08:09:53', '2026-08-13 08:09:53'),
(8, 8, 'helen helen helen', 37, 'aya Ali saleh', '2026-08-14', '', 'confirmed', '21:09:00', '2026-08-13', '2026-08-13 08:14:07', '2026-08-13 08:14:42');

-- --------------------------------------------------------

--
-- Table structure for table `doctor_patient_assignment`
--

CREATE TABLE `doctor_patient_assignment` (
  `assignment_id` bigint(20) UNSIGNED NOT NULL,
  `doctor_id` int(11) DEFAULT NULL,
  `patient_id` int(11) DEFAULT NULL,
  `assigned_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `status` varchar(20) DEFAULT 'active'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `doctor_patient_assignment`
--

INSERT INTO `doctor_patient_assignment` (`assignment_id`, `doctor_id`, `patient_id`, `assigned_at`, `status`) VALUES
(1, 1, 2, '2026-08-10 11:47:14', 'active');

-- --------------------------------------------------------

--
-- Table structure for table `doctor_profiles`
--

CREATE TABLE `doctor_profiles` (
  `doctor_id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `medical_id` varchar(50) DEFAULT NULL,
  `specialization` varchar(100) DEFAULT NULL,
  `certifications` text DEFAULT NULL,
  `gender` varchar(20) DEFAULT 'Not specified'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `doctor_profiles`
--

INSERT INTO `doctor_profiles` (`doctor_id`, `user_id`, `medical_id`, `specialization`, `certifications`, `gender`) VALUES
(1, 9, '123490', 'cardiology', 'شهادة جامعة اللاذقيه جراحة الأعصاب', 'Not specified'),
(2, 11, '1234905', 'cardiology', 'شهادة جامعة اللاذقيه جراحة الأعصاب', 'Not specified'),
(3, 12, '1234909', 'cardiology', 'شهادة جامعة اللاذقيه جراحة الأعصاب', 'Not specified'),
(4, 13, '1234900', 'neurology', 'شهادة جامعة اللاذقيه جراحة الأعصاب', 'Not specified'),
(5, 14, '1234906', 'ophthalmology', 'تحلبل', 'Not specified'),
(6, 15, '123490', 'الجهاز الهضمي', 'تحلبل', 'Not specified'),
(7, 17, '123499', 'الجلدية', 'شهادة جامعة اللاذقيه جراحة الأعصاب', 'Not specified'),
(8, 18, '123490', 'أمراض القلب', 'شهادة جامعة اللاذقيه', 'Not specified'),
(9, 37, '123490', 'أمراض القلب', 'شهادة جامعة اللاذقيه جراحة الأعصاب', 'Not specified'),
(10, 41, '123484', 'النساء والتوليد', 'ن', 'Male');

-- --------------------------------------------------------

--
-- Table structure for table `lab_results`
--

CREATE TABLE `lab_results` (
  `result_id` bigint(20) UNSIGNED NOT NULL,
  `patient_id` int(11) DEFAULT NULL,
  `test_name` varchar(50) NOT NULL,
  `test_value` decimal(10,2) NOT NULL,
  `unit` varchar(20) DEFAULT NULL,
  `test_date` date NOT NULL DEFAULT current_timestamp(),
  `added_by_nurse_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `lab_results`
--

INSERT INTO `lab_results` (`result_id`, `patient_id`, `test_name`, `test_value`, `unit`, `test_date`, `added_by_nurse_id`) VALUES
(1, 8, 'Glucose', 888.00, '900', '2026-08-10', 10);

-- --------------------------------------------------------

--
-- Table structure for table `medical_notes`
--

CREATE TABLE `medical_notes` (
  `id` int(11) NOT NULL,
  `patient_id` int(11) NOT NULL,
  `doctor_id` int(11) NOT NULL,
  `note_text` text NOT NULL,
  `diagnosis` text DEFAULT NULL,
  `prescription` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `medical_notes`
--

INSERT INTO `medical_notes` (`id`, `patient_id`, `doctor_id`, `note_text`, `diagnosis`, `prescription`, `created_at`, `updated_at`) VALUES
(1, 40, 39, 'sleep 12 houer ', NULL, NULL, '2026-08-16 05:02:53', '2026-08-16 05:02:53'),
(2, 40, 41, 'dont eat fast food', NULL, NULL, '2026-08-16 05:11:01', '2026-08-16 05:11:01'),
(3, 40, 41, 'die', NULL, NULL, '2026-08-16 05:19:40', '2026-08-16 05:19:40');

-- --------------------------------------------------------

--
-- Table structure for table `medical_reports`
--

CREATE TABLE `medical_reports` (
  `report_id` bigint(20) UNSIGNED NOT NULL,
  `patient_id` int(11) DEFAULT NULL,
  `doctor_id` int(11) DEFAULT NULL,
  `report_content` text NOT NULL,
  `encryption_key_id` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `title` varchar(255) DEFAULT 'Medical Report',
  `recommendations` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `medical_reports`
--

INSERT INTO `medical_reports` (`report_id`, `patient_id`, `doctor_id`, `report_content`, `encryption_key_id`, `created_at`, `title`, `recommendations`) VALUES
(1, 2, 1, 'U2FsdGVkX19v8nJk...Encrypted_Data_Example', NULL, '2026-08-10 11:47:14', 'Medical Report', NULL),
(2, 2, 1, 'U2FsdGVkX19v8nJk...Encrypted_Data_Example', NULL, '2026-08-10 11:48:18', 'Medical Report', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `nurse_profiles`
--

CREATE TABLE `nurse_profiles` (
  `nurse_id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `medical_id` varchar(50) DEFAULT NULL,
  `specialization` varchar(100) DEFAULT NULL,
  `department` varchar(100) DEFAULT NULL,
  `certifications` text DEFAULT NULL,
  `shift` varchar(20) DEFAULT NULL,
  `years_experience` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `gender` varchar(20) DEFAULT 'Not specified'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `nurse_profiles`
--

INSERT INTO `nurse_profiles` (`nurse_id`, `user_id`, `medical_id`, `specialization`, `department`, `certifications`, `shift`, `years_experience`, `created_at`, `gender`) VALUES
(1, 7, '123490', '', 'emergency', 'شهادة جامعة اللاذقيه جراحة الأعصاب', 'Night', 8, '2026-08-10 17:51:14', 'Not specified'),
(2, 10, '1234909', '', 'cardiology', 'تحلبل', 'Night', 8, '2026-08-10 18:01:19', 'Not specified'),
(3, 16, '1234', '', 'administration', 'تحلبل', 'Night', 7, '2026-08-11 10:40:24', 'Not specified'),
(4, 38, '5667', '', 'oncology', 'شهادة جامعة اللاذقيه جراحة الأعصاب', 'Evening', 8, '2026-08-13 08:16:14', 'Not specified'),
(5, 39, '12348', 'العظام', 'emergency', 'ن', 'Evening', 85, '2026-08-16 05:54:09', 'Not specified');

-- --------------------------------------------------------

--
-- Table structure for table `patient_profiles`
--

CREATE TABLE `patient_profiles` (
  `profile_id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `birth_date` date DEFAULT NULL,
  `gender` varchar(10) DEFAULT NULL,
  `blood_type` varchar(5) DEFAULT NULL,
  `chronic_diseases` text DEFAULT NULL,
  `age` int(11) DEFAULT NULL,
  `weight` double DEFAULT NULL,
  `height` double DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `patient_profiles`
--

INSERT INTO `patient_profiles` (`profile_id`, `user_id`, `birth_date`, `gender`, `blood_type`, `chronic_diseases`, `age`, `weight`, `height`, `updated_at`) VALUES
(1, 2, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-08-10 11:48:18'),
(3, 3, '1966-01-01', 'Not specif', 'B+', 'myocardial_infarction', 60, 55, 160, '2026-08-10 09:12:01'),
(4, 4, '2018-01-01', 'Not specif', 'B-', 'myocardial_infarction', 8, 130, 160, '2026-08-10 10:01:18'),
(5, 8, '1960-12-31', 'Female', 'A-', 'الربو', 65, 130, 160, '2026-08-11 10:42:55'),
(6, 36, '1938-01-01', 'Male', 'O+', 'heart_disease', 88, 130, 160, '2026-08-11 17:17:01'),
(7, 40, '1984-01-01', 'Female', 'AB-', 'hypertension', 42, 44, 140, '2026-08-16 04:54:07');

-- --------------------------------------------------------

--
-- Table structure for table `specialization_diseases`
--

CREATE TABLE `specialization_diseases` (
  `id` int(11) NOT NULL,
  `specialization` varchar(100) NOT NULL,
  `disease_value` varchar(100) NOT NULL,
  `disease_label` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `specialization_diseases`
--

INSERT INTO `specialization_diseases` (`id`, `specialization`, `disease_value`, `disease_label`, `created_at`, `updated_at`) VALUES
(1, 'أمراض القلب', 'diabetes', 'السكري', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(2, 'أمراض القلب', 'hypertension', 'ضغط الدم المرتفع', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(3, 'أمراض القلب', 'heart_disease', 'أمراض القلب', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(4, 'أمراض القلب', 'heart_failure', 'قصور القلب', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(5, 'أمراض القلب', 'arrhythmia', 'اضطراب النبض', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(6, 'أمراض القلب', 'coronary_artery_disease', 'تصلب الشرايين', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(7, 'أمراض القلب', 'angina', 'الذبحة الصدرية', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(8, 'أمراض القلب', 'myocardial_infarction', 'احتشاء عضلة القلب', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(9, 'الغدد الصماء', 'diabetes', 'السكري', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(10, 'الغدد الصماء', 'thyroid_disorder', 'اضطرابات الغدة الدرقية', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(11, 'الغدد الصماء', 'hypothyroidism', 'قصور الغدة الدرقية', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(12, 'الغدد الصماء', 'hyperthyroidism', 'فرط نشاط الغدة الدرقية', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(13, 'الغدد الصماء', 'obesity', 'السمنة', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(14, 'الغدد الصماء', 'metabolic_syndrome', 'متلازمة التمثيل الغذائي', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(15, 'الجهاز الهضمي', 'liver_disease', 'أمراض الكبد', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(16, 'الجهاز الهضمي', 'hepatitis', 'التهاب الكبد', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(17, 'الجهاز الهضمي', 'hepatitis_b', 'التهاب الكبد ب', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(18, 'الجهاز الهضمي', 'hepatitis_c', 'التهاب الكبد ج', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(19, 'الجهاز الهضمي', 'cirrhosis', 'تليف الكبد', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(20, 'الجهاز الهضمي', 'ibs', 'متلازمة القولون العصبي', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(21, 'الجهاز الهضمي', 'crohns', 'مرض كرون', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(22, 'الجهاز الهضمي', 'ulcerative_colitis', 'التهاب القولون التقرحي', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(23, 'الجهاز الهضمي', 'gerd', 'ارتجاع المريء', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(24, 'الجهاز الهضمي', 'gastritis', 'التهاب المعدة', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(25, 'الجهاز الهضمي', 'peptic_ulcer', 'قرحة المعدة', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(26, 'الجهاز التنفسي', 'asthma', 'الربو', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(27, 'الجهاز التنفسي', 'copd', 'الانسداد الرئوي المزمن (COPD)', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(28, 'الجهاز التنفسي', 'pulmonary_fibrosis', 'تليف الرئة', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(29, 'الجهاز التنفسي', 'sleep_apnea', 'توقف التنفس أثناء النوم', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(30, 'الأعصاب', 'epilepsy', 'الصرع', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(31, 'الأعصاب', 'stroke', 'الجلطة الدماغية', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(32, 'الأعصاب', 'migraine', 'الصداع النصفي', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(33, 'الأعصاب', 'parkinsons', 'مرض باركنسون', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(34, 'الأعصاب', 'multiple_sclerosis', 'التصلب المتعدد', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(35, 'الأعصاب', 'alzheimers', 'مرض الزهايمر', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(36, 'الجراحة العامة', 'appendicitis', 'التهاب الزائدة الدودية', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(37, 'الجراحة العامة', 'hernia', 'الفتق', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(38, 'الجراحة العامة', 'gallstones', 'حصوات المرارة', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(39, 'طب الأطفال', 'asthma', 'الربو', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(40, 'طب الأطفال', 'diabetes', 'السكري', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(41, 'طب الأطفال', 'epilepsy', 'الصرع', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(42, 'النساء والتوليد', 'pcos', 'متلازمة تكيس المبايض', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(43, 'النساء والتوليد', 'endometriosis', 'التهاب بطانة الرحم', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(44, 'النساء والتوليد', 'fibroids', 'الأورام الليفية الرحمية', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(45, 'النساء والتوليد', 'menopause', 'سن اليأس', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(46, 'العظام', 'osteoporosis', 'هشاشة العظام', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(47, 'العظام', 'scoliosis', 'الجنف', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(48, 'العظام', 'herniated_disc', 'انزلاق غضروفي', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(49, 'العظام', 'arthritis', 'التهاب المفاصل', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(50, 'العظام', 'rheumatoid_arthritis', 'التهاب المفاصل الروماتويدي', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(51, 'العظام', 'osteoarthritis', 'خشونة المفاصل', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(52, 'العظام', 'lupus', 'الذئبة الحمامية', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(53, 'العظام', 'gout', 'النقرس', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(54, 'العظام', 'fibromyalgia', 'الألم العضلي الليفي', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(55, 'الجلدية', 'psoriasis', 'الصدفية', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(56, 'الجلدية', 'eczema', 'الأكزيما', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(57, 'الجلدية', 'vitiligo', 'البهاق', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(58, 'الجلدية', 'acne', 'حب الشباب', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(59, 'العيون', 'glaucoma', 'الجلوكوما', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(60, 'العيون', 'cataract', 'إعتام عدسة العين', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(61, 'العيون', 'diabetic_retinopathy', 'اعتلال الشبكية السكري', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(62, 'العيون', 'macular_degeneration', 'تنكس البقعة الصفراء', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(63, 'الأذن والأنف والحنجرة', 'sinusitis', 'التهاب الجيوب الأنفية', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(64, 'الأذن والأنف والحنجرة', 'allergic_rhinitis', 'التهاب الأنف التحسسي', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(65, 'الأذن والأنف والحنجرة', 'tonsillitis', 'التهاب اللوزتين', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(66, 'الأذن والأنف والحنجرة', 'vertigo', 'الدوخة', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(67, 'الطب النفسي', 'depression', 'الاكتئاب', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(68, 'الطب النفسي', 'anxiety', 'القلق', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(69, 'الطب النفسي', 'bipolar_disorder', 'اضطراب ثنائي القطب', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(70, 'الطب النفسي', 'schizophrenia', 'الفصام', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(71, 'الطب النفسي', 'ocd', 'الوسواس القهري', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(72, 'الكلى', 'kidney_disease', 'أمراض الكلى', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(73, 'الكلى', 'chronic_kidney_disease', 'الفشل الكلوي المزمن', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(74, 'الكلى', 'kidney_stones', 'حصوات الكلى', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(75, 'الكلى', 'nephrotic_syndrome', 'متلازمة النفروز', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(76, 'الأورام', 'cancer', 'السرطان', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(77, 'الأورام', 'breast_cancer', 'سرطان الثدي', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(78, 'الأورام', 'lung_cancer', 'سرطان الرئة', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(79, 'الأورام', 'colon_cancer', 'سرطان القولون', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(80, 'الأورام', 'prostate_cancer', 'سرطان البروستاتا', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(81, 'الأورام', 'leukemia', 'سرطان الدم', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(82, 'الطب الباطني', 'diabetes', 'السكري', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(83, 'الطب الباطني', 'hypertension', 'ضغط الدم المرتفع', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(84, 'الطب الباطني', 'heart_disease', 'أمراض القلب', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(85, 'الطب الباطني', 'asthma', 'الربو', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(86, 'الطب الباطني', 'arthritis', 'التهاب المفاصل', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(87, 'الطب الباطني', 'kidney_disease', 'أمراض الكلى', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(88, 'الطب الباطني', 'liver_disease', 'أمراض الكبد', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(89, 'الطب الباطني', 'thyroid_disorder', 'اضطرابات الغدة الدرقية', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(90, 'الطب العام', 'diabetes', 'السكري', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(91, 'الطب العام', 'hypertension', 'ضغط الدم المرتفع', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(92, 'الطب العام', 'heart_disease', 'أمراض القلب', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(93, 'الطب العام', 'asthma', 'الربو', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(94, 'الطب العام', 'arthritis', 'التهاب المفاصل', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(95, 'الطب العام', 'depression', 'الاكتئاب', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(96, 'الطب العام', 'anxiety', 'القلق', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(97, 'الطب العام', 'anemia', 'فقر الدم', '2026-08-10 11:47:15', '2026-08-10 11:47:15'),
(99, 'قلب وشرايين', 'hypertension', 'ضغط الدم المرتفع', '2026-08-11 11:51:25', '2026-08-11 11:51:25'),
(100, 'قلب وشرايين', 'heart_disease', 'أمراض القلب', '2026-08-11 11:51:25', '2026-08-11 11:51:25'),
(101, 'قلب وشرايين', 'heart_failure', 'قصور القلب', '2026-08-11 11:51:25', '2026-08-11 11:51:25'),
(102, 'قلب وشرايين', 'arrhythmia', 'اضطراب النبض', '2026-08-11 11:51:25', '2026-08-11 11:51:25'),
(103, 'قلب وشرايين', 'atherosclerosis', 'تصلب الشرايين', '2026-08-11 11:51:25', '2026-08-11 11:51:25'),
(104, 'قلب وشرايين', 'angina', 'الذبحة الصدرية', '2026-08-11 11:51:25', '2026-08-11 11:51:25'),
(105, 'قلب وشرايين', 'myocardial_infarction', 'احتشاء عضلة القلب', '2026-08-11 11:51:25', '2026-08-11 11:51:25');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` int(11) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` text NOT NULL,
  `role` enum('doctor','patient','admin','nurse') NOT NULL,
  `phone_number` varchar(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`user_id`, `full_name`, `email`, `password_hash`, `role`, `phone_number`, `created_at`) VALUES
(1, 'د. أحمد العلي', 'ahmad@hospital.com', 'hashed_password_123', 'doctor', '', '2026-08-10 11:48:18'),
(2, 'أنس سليمان', 'anas@email.com', 'hashed_password_456', 'patient', '', '2026-08-10 11:48:18'),
(3, 'aya Ali saleh', 'salehaya717@gmail.com', '$2b$10$uDyf0cD8wJOcFmGBFxXZZegiN/bytLWqOUbRdZgX0D8W9u/xmHAyS', 'patient', '0997854333', '2026-08-10 12:12:01'),
(4, 'nurse Nasser saleh', 'nursea717@gmail.com', '$2b$10$Aeic2t.hjlV82GZLOxRdD.4JF2bb8ihWke47g1Bf9xxi0ufQiZUNO', 'patient', '0997854333', '2026-08-10 13:01:18'),
(5, 'patient patient patient', 'patient@gmail.com', '$2b$10$u5E27Un1d0lZky7kOhxI7upO6QXVlSm6ZPTl5OrLCJ95n8NFvbpoK', 'patient', '0997854333', '2026-08-10 16:43:08'),
(6, 'fada fada fada', 'fada@gmail.com', '$2b$10$UMQ9LLxrRBSWGys3sxqYYOULNREy0b5At13JuKzPJZth56c6YVmcS', 'patient', '0997854333', '2026-08-10 17:00:54'),
(7, 'aya Ali saleh', 'hhh7@gmail.com', '$2b$10$.nggtmrJe.wLyyVt.u9sfOObag41kGazDmKjyd5ySfJ5MaDDvAn7a', 'nurse', '0997854333', '2026-08-10 17:51:14'),
(8, 'helen helen helen', 'patient2@gmail.com', '$2b$10$ScgKMpbauN6hxBAtgUvrYecC/gvTpMLXnz9znIlgGh/pAyUsehXDu', 'patient', '0997854333', '2026-08-10 17:53:30'),
(9, 'aya Ali saleh', 'doctor2@gmaili.com', '$2b$10$bQxEuq6ccSybCPm.yRJMNOJO7OtVTgXE.01USa4OCNcRXhSWwvUzy', 'doctor', '0997854333', '2026-08-10 17:54:35'),
(10, 'aya Mark saleh', 'salehaya717@gmai.com', '$2b$10$TvBRkadPNNsLDdbJ8.2lY.3HmjlGZ5Wsi2elUwzU5MGNVJhoFNONy', 'nurse', '0997854333', '2026-08-10 18:01:19'),
(11, 'aya Ali saleh', 'doctorrrrrrrr@gmail.com', '$2b$10$xNv65rv0TYfn7zZvAgMAtu0uam3AUUrVfwARwfl7c2wM3piBl8vue', 'doctor', '0997854333', '2026-08-10 18:07:21'),
(12, 'aya Ali saleh', 'doct99or@gmail.com', '$2b$10$lw39n/sk/vkl0ZweVKmya.Sep5MZkAV5Z05hhKUGjvGaXxqiLjPSy', 'doctor', '0997854333', '2026-08-10 18:15:02'),
(13, 'aya Ali saleh', 'doctor22@gmail.com', '$2b$10$.Zl4/WAk1L3ZbGsfaqnAzOhL0AUlgkM5BKhxvbtKuk6UodbUfU5L2', 'doctor', '0997854333', '2026-08-10 18:22:36'),
(14, 'aya talal saleh', 'doc@gmai.com', '$2b$10$ByXTwRjqe684g5W2aAx2/OMsR4aDyxxQkZhPue8r7FJf/KrT9.fae', 'doctor', '0997854333', '2026-08-11 10:24:39'),
(15, 'aya talal saleh', 'doct@gmai.com', '$2b$10$klZ/bVajh9nqEQsnycRBf.lbCjhY1lXxq7pfVZYxNWh.y2L20oB/q', 'doctor', '0997854333', '2026-08-11 10:39:15'),
(16, 'aya talal saleh', 'nurse@gmai.com', '$2b$10$MxW89r3usBbfOciVMgLZnutqSqMdxuvVGf4XJtHT5gDlhxJfsTYae', 'nurse', '0997854333', '2026-08-11 10:40:24'),
(17, 'kkk Kamil saleh', 'kkk@gmail.com', '$2b$10$/nvoVCdnaUEponIooRCdO.j6DoTfJvdV0tKZaKiWYky0BdbSVA55O', 'doctor', '0997854333', '2026-08-11 11:35:48'),
(18, 'خحخح Mark saleh', 'atata@gmail.com', '$2b$10$.F2P/9Bkkk0mc.puIeECg.8QsdQChlpdXOW0ec1pybRtsSVTqaSaC', 'doctor', '0997854333', '2026-08-11 12:35:24'),
(36, 'lllll Ali saleh', 'ahma124@gmail.com', '$2b$10$L/PgLnciCzF84A2LEvomSe738VvW7BjRHyfNZV34DjO5tMb/JGI26', 'patient', '0997854333', '2026-08-11 17:17:01'),
(37, 'aya Ali saleh', 'doct34@gmai.com', '$2b$10$/4XQY.ZhmL4ZArr6.kdMme47LHU.lu4T410KT5qkNTReAc9RmrDqq', 'doctor', '0997854333', '2026-08-13 08:13:15'),
(38, 'pooo ioo ooo', 'poo@gmail.com', '$2b$10$MS5NKKEyo6bQAjvReJUG8.1A/pCLW.SJgPRuMKVeBAdgpBqMprpxW', 'nurse', '0997854333', '2026-08-13 08:16:14'),
(39, 'Wael mohammad madi', 'nurse@gmail.com', '$2b$10$ijwsLvyM12aHwIMxdlbP6OAkja8.Yl4OcSyldi8prdtLUI84j/j6K', 'nurse', '0987655656', '2026-08-16 04:32:46'),
(40, 'Zainab Mohamad Hasan', 'zainab@gmail.com', '$2b$10$eEr7G3kC.HzO79R0oDU2NO3RsigjMbvWqmuY8jbgyd77SfHQU4YGq', 'patient', '0987655656', '2026-08-16 04:54:07'),
(41, 'Fadi Gourge Daa', 'fadi.doctor@gmail.com', '$2b$10$EfElKYcFgPBoskqxBxQ8Gex8OO0bryU/Lo0gEFpLHVTcJz4VMvdDi', 'doctor', '0987655656', '2026-08-16 05:09:50');

-- --------------------------------------------------------

--
-- Table structure for table `vitalsigns`
--

CREATE TABLE `vitalsigns` (
  `vital_id` int(11) NOT NULL,
  `patient_id` int(11) NOT NULL,
  `temperature` decimal(4,1) DEFAULT NULL,
  `blood_pressure` varchar(20) DEFAULT NULL,
  `heart_rate` int(11) DEFAULT NULL,
  `respiratory_rate` int(11) DEFAULT NULL,
  `oxygen_saturation` decimal(5,2) DEFAULT NULL,
  `weight` decimal(5,2) DEFAULT NULL,
  `height` decimal(5,2) DEFAULT NULL,
  `recorded_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `vitalsigns`
--

INSERT INTO `vitalsigns` (`vital_id`, `patient_id`, `temperature`, `blood_pressure`, `heart_rate`, `respiratory_rate`, `oxygen_saturation`, `weight`, `height`, `recorded_at`) VALUES
(1, 5, 37.0, '120/80', 78, 67, 34.00, 130.00, 160.00, '2026-08-10 15:01:51'),
(2, 5, 37.0, '120/80', 56, 55, 34.00, 130.00, 160.00, '2026-08-10 15:02:05'),
(3, 5, 0.0, '120/80', 569, 5, 4.00, 130.00, 160.00, '2026-08-10 15:02:18'),
(4, 5, 37.0, '120/80', 78, NULL, 34.00, 130.00, 160.00, '2026-08-10 15:04:22'),
(5, 5, 37.0, '120/80', 56, 67, 34.00, 130.00, 160.00, '2026-08-13 05:17:14'),
(6, 7, 1.0, '2', 3, 1, 2.00, 44.00, 140.00, '2026-08-16 02:01:14'),
(7, 7, 3.0, '6', 5, 6, 6.00, 44.00, 140.00, '2026-08-16 02:01:28'),
(8, 7, 44.0, '45', 12, 45, 45.00, 44.00, 140.00, '2026-08-16 02:01:55');

-- --------------------------------------------------------

--
-- Table structure for table `vital_signs`
--

CREATE TABLE `vital_signs` (
  `sign_id` bigint(20) UNSIGNED NOT NULL,
  `patient_id` int(11) DEFAULT NULL,
  `blood_pressure_sys` int(11) DEFAULT NULL,
  `blood_pressure_dia` int(11) DEFAULT NULL,
  `heart_rate` int(11) DEFAULT NULL,
  `blood_sugar` decimal(5,2) DEFAULT NULL,
  `oxygen_level` int(11) DEFAULT NULL,
  `measured_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `vital_signs`
--

INSERT INTO `vital_signs` (`sign_id`, `patient_id`, `blood_pressure_sys`, `blood_pressure_dia`, `heart_rate`, `blood_sugar`, `oxygen_level`, `measured_at`) VALUES
(1, 2, 130, 85, 80, 110.50, 97, '2026-04-01 07:00:00'),
(2, 2, 120, 80, 72, 95.00, 99, '2026-04-05 06:30:00'),
(3, 2, 130, 85, 80, 110.50, 97, '2026-04-01 07:00:00'),
(4, 2, 120, 80, 72, 95.00, 99, '2026-04-05 06:30:00');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `appointments`
--
ALTER TABLE `appointments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_appointments_doctor_id` (`doctor_id`),
  ADD KEY `idx_appointments_patient_id` (`patient_id`),
  ADD KEY `idx_appointments_status` (`status`),
  ADD KEY `idx_appointments_requested_date` (`requested_date`);

--
-- Indexes for table `doctor_patient_assignment`
--
ALTER TABLE `doctor_patient_assignment`
  ADD PRIMARY KEY (`assignment_id`),
  ADD UNIQUE KEY `doctor_id` (`doctor_id`,`patient_id`);

--
-- Indexes for table `doctor_profiles`
--
ALTER TABLE `doctor_profiles`
  ADD PRIMARY KEY (`doctor_id`),
  ADD UNIQUE KEY `user_id` (`user_id`);

--
-- Indexes for table `lab_results`
--
ALTER TABLE `lab_results`
  ADD PRIMARY KEY (`result_id`),
  ADD KEY `idx_lab_results_patient_date` (`patient_id`,`test_date`);

--
-- Indexes for table `medical_notes`
--
ALTER TABLE `medical_notes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_patient_id` (`patient_id`),
  ADD KEY `idx_doctor_id` (`doctor_id`),
  ADD KEY `idx_created_at` (`created_at`);

--
-- Indexes for table `medical_reports`
--
ALTER TABLE `medical_reports`
  ADD PRIMARY KEY (`report_id`);

--
-- Indexes for table `nurse_profiles`
--
ALTER TABLE `nurse_profiles`
  ADD PRIMARY KEY (`nurse_id`),
  ADD UNIQUE KEY `user_id` (`user_id`);

--
-- Indexes for table `patient_profiles`
--
ALTER TABLE `patient_profiles`
  ADD PRIMARY KEY (`profile_id`),
  ADD UNIQUE KEY `user_id` (`user_id`);

--
-- Indexes for table `specialization_diseases`
--
ALTER TABLE `specialization_diseases`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_specialization_disease` (`specialization`,`disease_value`),
  ADD KEY `idx_specialization_diseases_specialization` (`specialization`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `vitalsigns`
--
ALTER TABLE `vitalsigns`
  ADD PRIMARY KEY (`vital_id`),
  ADD KEY `patient_id` (`patient_id`);

--
-- Indexes for table `vital_signs`
--
ALTER TABLE `vital_signs`
  ADD PRIMARY KEY (`sign_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `appointments`
--
ALTER TABLE `appointments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `doctor_patient_assignment`
--
ALTER TABLE `doctor_patient_assignment`
  MODIFY `assignment_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `doctor_profiles`
--
ALTER TABLE `doctor_profiles`
  MODIFY `doctor_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `lab_results`
--
ALTER TABLE `lab_results`
  MODIFY `result_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `medical_notes`
--
ALTER TABLE `medical_notes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `medical_reports`
--
ALTER TABLE `medical_reports`
  MODIFY `report_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `nurse_profiles`
--
ALTER TABLE `nurse_profiles`
  MODIFY `nurse_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `patient_profiles`
--
ALTER TABLE `patient_profiles`
  MODIFY `profile_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `specialization_diseases`
--
ALTER TABLE `specialization_diseases`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=106;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=42;

--
-- AUTO_INCREMENT for table `vitalsigns`
--
ALTER TABLE `vitalsigns`
  MODIFY `vital_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `vital_signs`
--
ALTER TABLE `vital_signs`
  MODIFY `sign_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `appointments`
--
ALTER TABLE `appointments`
  ADD CONSTRAINT `fk_appointments_doctor` FOREIGN KEY (`doctor_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_appointments_patient` FOREIGN KEY (`patient_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE;

--
-- Constraints for table `doctor_profiles`
--
ALTER TABLE `doctor_profiles`
  ADD CONSTRAINT `doctor_profiles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE;

--
-- Constraints for table `medical_notes`
--
ALTER TABLE `medical_notes`
  ADD CONSTRAINT `medical_notes_ibfk_1` FOREIGN KEY (`patient_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `medical_notes_ibfk_2` FOREIGN KEY (`doctor_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE;

--
-- Constraints for table `nurse_profiles`
--
ALTER TABLE `nurse_profiles`
  ADD CONSTRAINT `nurse_profiles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE;

--
-- Constraints for table `patient_profiles`
--
ALTER TABLE `patient_profiles`
  ADD CONSTRAINT `patient_profiles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE;

--
-- Constraints for table `vitalsigns`
--
ALTER TABLE `vitalsigns`
  ADD CONSTRAINT `vitalsigns_ibfk_1` FOREIGN KEY (`patient_id`) REFERENCES `patient_profiles` (`profile_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
