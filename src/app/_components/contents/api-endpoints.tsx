import { environment } from "@/config/environment";

export const AppApiEndpoints = {
  API_END_POINT: environment.baseURL,

  AUTH: {
    LOGIN: "/signin",
    LOGOUT: "/signout",
    STUDENTS_SIGNIN: "/studentsignin",
  },

  TENANTACCESS: {
    GET_ACCESS: (tenantId: string) => `/tenant-portal/${tenantId}/access`,
    GET_USERS_BY_ROLE: (tenantId: string, role: string) =>
      `/tenant/${encodeURIComponent(tenantId)}/users?role=${encodeURIComponent(role)}`,
  },

  USER: {
    GET: "/users",
    CREATE: "/users",
    GET_TEACHER_STATUS_COUNT: "/teacher/statuscount",
    GET_TEACHER_GENDER_COUNT: "/teacher/gendercount",
    GET_OTHER_EMPLOYEES: "/otheremployees",
  },

  NOTIFICATION: {
    GET_LIST: "/notification/getlist",
    CARD_DETAILS: "/notification/card-details",
    REQUEST_LIST: "/notification/request-list",
    CREATE: "/notification",
    UPDATE: "/notification",
  },

  EVALUATION: {
    GET_LIST: "/evaluationlist",
    CREATE: "/evaluation",
    UPDATE: "/evaluation",
    GET_COUNTRIES_COUNT: "/countiescount",
    PREFERRED_TEACHERS: "/preferredteachers",
    STUDENT_COURSE: "/studentcourse",
    TEACHER_STATUS: "/teacherstatus",
  },

  STUDENT: {
    GET_LIST: "/studentlist",
    CREATE: "/student",
  },

  TRIAL_MANAGEMENT: {
    ASSIGN_TEACHER: "/trial-management/assign-teacher",
  },

  MEETING: {
    GET_LIST: "/meetinglist",
    CREATE: "/addMeeting",
    GET_SUPERVISOR_MEETING: "/allMeetings",
    GET_SUPERVISOR_MEET: "/meeting",
  },

  INVOICE: {
    GET_LIST: "/invoice",
    TOTAL_GET_LIST: "/totalinvoice",
    CREATE: "/invoice/send",
    INVOICE_DUE_BY_DATES: "/invoiceduebydates",
    STUDENT_INVOICE: "/studentinvoice",
    STUDENT_INVOICE_LIST: "/studentinvoice/list",
    INVOICE_COUNTS: "/invoicecounts",
    STUDENT_INVOICE_BYID: "/studentinvoiceById",
    CREATE_SUBSCRIPTION_INVOICE: "/subscription-invoices",
    GET_INVOICE_CARD_COUNT: "/subscription-invoices/dashboard-count",
    GET_INVOICE_TABLE: "/subscription-invoices",
    GET_FINANCE_TRANSATIONS: "/finance/transactions",
    GET_FINANCE_TRANSACTION_BY_ID: (tenantId: string, transactionId: string) =>
      `/finance/transactions/tenant/${encodeURIComponent(tenantId)}/${encodeURIComponent(transactionId)}`,
    GET_FINANCE_TRANSATION_CARDS: "/finance/transactions/cards",
  },

  CALENDAR: {
    GET: "/meetingSchedulelist",
  },

  GROUPCLASS: {
    CREATE: "/groupclassschedule/bulkcreate",
  },

  ALSTUDENTS: {
    GET: "/alstudents",
    GET_STUDENTS_COUNTRY_COUNT: "/alstudents/studentscountrycount",
    GET_STUDENTS_RECORD_COUNT: "/alstudents/studentsrecordcount",
    GET_STUDENTS_GENDER_COUNT: "/alstudents/studentsGender",
    ALSTUDENTS_STUDENTS_LEVEL: "/alstudents/studentslevel",
  },

  LEAVE: {
    CREATE: "/leaverequest",
    GET: "/leaverequest",
    LEAVE_CARD: "/leaverequest/card",
    LEAVE_SUMMARY_LIST: "/leavesummary/list",
    LEAVE_SUMMARY_BY_ID: (id: string) =>
      `/leaveSummary/${encodeURIComponent(id)}`,
    CANCEL_REQUEST: (id: string) =>
      `/leaverequest/${encodeURIComponent(id)}/cancel`,
    UPDATE: "/leavesummary",
  },

  SUPERVISOR_ATTENDANCE: {
    RECORD: "/tenant/supervisor-attendance",
    GET_MY_HISTORY: "/tenant/supervisor-attendance/role",
    GET_MONTHLY_SUMMARY: "/tenant/supervisor-attendance/role/monthly-summary",
    GET_BY_ID: (id: string) =>
      `/tenant/supervisor-attendance/${encodeURIComponent(id)}`,
  },

  DASHBOARD: {
    GET_UPCOMING_CLASSES: "/dashboard/ac/upcomingclass",
    GET_TEACHERS_ATTENDANCE: "dashboard/ac/teachersattendance",
    GET_WIDGETS: "/dashboard/widgets",
    GET_AC_UPCOMING_CLASSES: "/dashboard/ac/upcomingclass",
    GET_ADMIN_COUNT: "/dashboard/admin/count",
    DASHBOARD_ADMIN_TOTAL_CLASSES: "/dashboard/admin/totalclass",
    DASHBOARD_ADMIN_TOTAL_TRIAL_REQUESTS: "/dashboard/admin/totaltrialrequest",
    GET_TEACHER_COUNTS: "/dashboard/teacher/counts",
    GET_SUPERVISOR_COUNTS: "/dashboard/supervisor/counts",
    DASHBOARD_STUDENT_COUNTS: "/dashboard/student/counts",
    GET_TEACHER_FEMALEMALE: "/teacherfemalemale",
    GET_CARDS: "/dashboard/cards",
  },

  SUPER_ADMIN_DASHBOARD: {
    GET_CARDS: "/api/dashboard/cards",
    GET_RECENT_TENANTS: "/api/tenants/recent",
    GET_UPCOMING_RENEWALS: "/api/tenants/upcoming-renewals",
  },

  TICKET: {
    GET_TICKETS: "/tickets",
    GET_DASHBOARD_CARDS: "/tickets/dashboard/cards",
    ACKNOWLEDGE: (ticketId: string) =>
      `/tickets/${encodeURIComponent(ticketId)}/acknowledge`,
    RESOLVE: (ticketId: string) =>
      `/tickets/${encodeURIComponent(ticketId)}/resolve`,
    FORWARD: (ticketId: string) =>
      `/tickets/${encodeURIComponent(ticketId)}/forward`,
  },

  TENANT_BACKUP: {
    GET_DASHBOARD_CARDS: "/tenant/backup/dashboard/cards",
    GET_LIST: "/tenant/backup/list",
  },

  CLASSSHEDULE: {
    GET: "/classShedule",
    GET_CLASSSHEDULE_STUDENTS: "/classShedule/students",
    UPDATE_SLECTED_CLASS: "/classShedule",
    TEACHER_STUDENT_COUNT: "/teacher-student-count",
    STUDENT_ATTENDANCE_PERFORMANCE: "/studentattendanceperformance",
    TOTAL_TRAIL_CLASS: "/totaltrialclass",
    CLASSCHEDULE_TOTAL_CLASSES: "/classShedule/totalclasses",
    CLASS_STATUS_COUNT: "/classShedule/classstatuscount",
    CLASS_WISE_COUNT: "/classShedule/classwisecount",
    TEACHER_CLASSES: "/classShedule/teacher",
    TEACHER_CLASS_LIST: "/classShedule/teacher/list",
    ALL_TRIAL_CLASSES: "/alltrialclass",
    TEACHER_COUNT: "/classShedule/teacher/count",
    TEACHER_EARNINGS: "/teacher/earnings",
    UPDATE_TEACHER_RESCHEDULE: "/classShedule/teacherreschedule",
    GET_CLASS_STUDENT_ATT_COUNT: "/classstudentsattendancecounts",
    CLASS_SESSION_END: "/classSession/triggerEnd",
    GET_TEACHERMEETINGLIST: "/teacherMeetinglist",
    GET_TEACHER_TRAILCLASS: "/teachertrialclass",
    UPDATE_CLASS_ATTENDANCE: "/classShedule/attendanceupdate",
    UPDATE_GROUP_CLASSSCHEDULE: "/groupclassschedule/bulkupdate",
    UPDATE_CLASS_REQUEST_RESCHEDULE: "/classShedule/requestReshedule",
    GET_CLASS_TOTAL_HOURS: "/classShedule/totalhours",
    GET_CLASSSCHEDULE_ACTIVITY: "/classShedule/activity",
  },

  AVAILABLE_TIME_SLOT: {
    GET: "/teacher/availabletime",
    BOOK: "/teacher/availabletime/book",
  },

  PAYMENT: {
    CREATE_PAYMENT_INTENT: "/create-payment-intent",
    GET_STUDENT_PAYMENT_HISTORY: "/student/paymenthistory",
    CREATE_STUDENT_PAYMENT: "/student/create-payment-intent",
    CREATE_SUPERADMIN_SUBSCRIPTION: "/subscription-invoices/payment",
    GET_SUPERADMIN_SUBSCRIPTION: "/subscription-invoices",
  },

  APPLICANTS: {
    GET_LIST: "/applicants",
    GET_APPLICANT_COUNT_BY_COUNTRY: "/applicants/countriescount",
    GET_APPLICATION_SUPERVISOR: "/application",
    CREATE_INTERVIEW_SCHEDULE: "/interview-schedule",
    RESCHEDULE_INTERVIEW: (recruitmentId: string) =>
      `/interview-schedule/${encodeURIComponent(recruitmentId)}`,
  },

  MEETING_MINUTES: {
    UPDATE_MINUTES: "/meetingminutes",
  },

  OTHEREMPLOYEE: {
    CREATE: "/otheremployee",
    GET_OTHER_EMPLOYEE: "/otheremp",
    GET_OTHER_EMPLOYEE_WAGES: "/empwages",
    UPDATE: "/otheremployee",
    SALARY_WAGES: "/salarywagesById",
    UPDATE_EMP_WAGES: "/empwages",
    GET_OTHER_EMPLOYEE_COUNT: "/otherempcount",
    GET_OTHER_EMPLOYEE_GENDER_COUNT: "/otheremp/gendercount",
    GET_OTHER_EMPLOYEE_COUNT_BY_COUNTRY: "/otheremp/countriescount",
    GET_WAGES: "salarywages",
    UPDATE_WAGES: "/salarywages",
  },

  EXPENSE: {
    CREATE: "/expense",
    GET_EXPENSE: "/expenseCardCounts",
    GET: "/expense",
  },

  REFUND: {
    CREATE_REQUEST: "/refund-request/create",
    GET_LIST: "/refund-transactions",
    GET_BY_ID: "/refund-transactions/${refundId}",
    UPDATE: "/refund-transactions/${refundId}",
    GET_DASHBOARD_COUNT: "/refund-transactions/dashboard-count",
  },

  REVENUE: {
    GET_DASHBOARD_COUNT: "/revenue/dashboard/count",
    GET_LATEST_TENANTS: "/revenue/latesttenant",
    GET_NET_REVENUE_OVERVIEW: "/revenue/netrevenue-overview",
    GET_MONTH_REVENUE: "/revenue/month-revenue",
  },

  TENANT_SUBSCRIPTION: {
    GET: "/tenantsubscription",
    GET_ANALYTICS_CARD: "/tenantsubscription/analytics/card",
    GET_DASHBOARD: "/tenant-subscriptions/dashboard",
  },

  CUSTOM_SERVICE_INVOICE: {
    CREATE: "/custom-service-invoices",
    GET_BY_ID: "/custom-service-invoices",
    GET_DASHBOARD_COUNT: "/custom-service-invoices/card",
    GET_LIST: "/custom-service-invoices",
    PAYMENT: (invoiceId: string) =>
      `/custom-service-invoices/${invoiceId}/payment`,
  },

  BILLING: {
    CREATE: "/billing",
    GET: "/billing",
    GET_DASHBOARD_COUNT: "/billing/cards",
  },

  COURSE: {
    GET_LIST: "/courses",
    CREATE: "/courses",
  },

  KNOWLEDGE_BASE: {
    CREATE: "/knowledgebase",
    LIST: "/knowledgebase/list",
  },

  ADMIN_MEETING: {
    CREATE: "/addadminMeeting",
    UPDATE: "/allAdminMeeting",
    GET_LIST: "/allAdminMeeting",
  },

  PACKAGAE: {
    POST: "/package",
  },

  RECRUITMENT: {
    UPDATE: "/admin",
    GET_TEACHER_OVERVIEW: "/teacheroverview",
    CREATE_SUPERVISOR_RECRUIT: "/recruit",
  },

  ANALYTICS: {
    STUDENT_VISITOR: "/studentvisitor",
    AMOUNT_BY_COUNTRY: "/amountbycountry",
    AMOUNT_BY_COURSE: "/amountbycourse",
    STUDENT_REVENUE: "/studentrevenue",
    TENANTS_GROWTH: "/analytics/tenants-growth",
    REVENUE_OVERVIEW: "/analytics/revenue-overview",
    TENANT_SUBSCRIPTION_ACTIVITIES: "/analytics/tenant-subscription-activities",
    SUBSCRIPTION_CHART_COUNT: "/analytics/chartcount",
    TENANT_DASHBOARD_SUMMARY: "/tenant/analytics/dashboard/summary",
    TENANT_DASHBOARD_ACTIVITY: "/tenant/analytics/dashboard/activity",
  },

  AUDIT_LOG: {
    GET_LIST: "/audit-log",
    GET_CARDS: "/audit-log/cards",
  },

  CHAT: {
    GET_ACTIVE_PLANS: "/api/plans/active",
    GET_TENANTS_BY_PLAN: (planId: string) =>
      `/api/tenant-subscriptions/tenantsbyplan/${planId}`,
    ROOM: "/chat-room",
    USER_ROOM: "/user/chat-room",
    USER_ROOM_BY_ID: (roomId: string) => `/user/chat-room/${encodeURIComponent(roomId)}`,
    USER_ROOM_LIST: (userId: string, filter: string) =>
      `/user/chat-room/${encodeURIComponent(userId)}?filter=${encodeURIComponent(filter)}`,
    ROOM_BY_ID: (roomId: string) => `/chat-room/${roomId}`,
    USER_MESSAGE: (source: string) => `/user/chat/${source}/message`,
    USER_SEEN: (source: string) => `/user/chat/${source}/seen`,
    USER_CLEAR: (source: string) => `/user/chat/${source}/clear`,
    USER_MESSAGE_SEEN_USERS: (source: string, messageId: string, userId: string) =>
      `/user/chat/${source}/message/${encodeURIComponent(messageId)}/seen/${encodeURIComponent(userId)}`,
    USER_DELETE_MESSAGE_FOR_EVERYONE: (source: string, messageId: string, userId: string) =>
      `/user/chat/${source}/message/${encodeURIComponent(messageId)}/everyone/${encodeURIComponent(userId)}`,
    USER_ROOM_MESSAGES: (source: string, roomId: string, userId: string, limit: number) =>
      `/user/chat/${source}/${encodeURIComponent(roomId)}/messages?userId=${encodeURIComponent(userId)}&page=1&limit=${limit}`,
    GET_GROUP_DETAILS_SUPERADMIN :(roomId: string) =>
      `/chat/groups/${roomId}`,
    GET_GROUP_DETAILS: (source: string, roomId: string) =>
      `/user/chat/${source}/groups/${roomId}`,
    MESSAGE: "/chat/message",
    CLEAR: "/chat/clear",
    SEEN: "/chat/seen",
    MESSAGE_SEEN_USERS: (messageId: string, userId: string) =>
      `/chat/message/${encodeURIComponent(messageId)}/seen/${encodeURIComponent(userId)}`,
    ROOM_MESSAGES: (roomId: string, userId: string, limit: number) =>
      `/chat/${encodeURIComponent(roomId)}/messages?userId=${encodeURIComponent(userId)}&page=1&limit=${limit}`,
    DELETE_MESSAGE_FOR_EVERYONE: (messageId: string, userId: string) =>
      `/chat/message/${encodeURIComponent(messageId)}/everyone/${encodeURIComponent(userId)}`,
  },

  ASSIGNMENT: {
    GET_LIST: "/assignments",
    CREATE: "/assignments",
    GET_ADMIN_ASSIGNMENT: "/adminassignment",
    CREATE_ADMIN_ASSIGNMENT: "/adminassignment",
    GET_STUDENT_ASSIGNMENTS: "/assignments/student",
    GET_TEACHER_ASS_CARD_COUNT: "/assignments/teacher/cardcount",
    GET_ALL_ASS: "/allAssignment",
    UPDATE: "/assignments",
    GROUP_ASSIGNMENTS: "/groupAssignments",
    GET_ADMIN_ASS: "/adminassignment/assignment",
    GET_ASSIGNMNET_QUESTIONLIST: "/assignments/questionlist",
    ASS_CARD_COUNT: "/assignments/cardcount",
  },

  LEVELS: {
    GET_LIST: "/levels",
    CREATE: "/levels",
    UPDATE: "/update-levels",
  },

  SHIFTSCHEDULE: {
    GET: "/shiftschedule",
    PUT: "/shiftschedule",
  },

  FILEUPLOAD: {
    GET_UPLOAD: "/files/view",
  },

  RBAC: {
    UPDATE_ACCESS: "/update-access",
    GET_ACCESS: "/update-access",
  },

  CHECKMAIL: {
    CREATE_CHECK: "/allcheck-email",
    CREATE_CHECK_EMAIL: "/check-email",
  },

  MESSAGES: {
    GET: "/realtimemessage",
    CREATE: "/realtimemessage",
  },

  SALARYWAGES: {
    GET_SALARY_CARD: "/salarywagesCardCount",
  },

  TEACHERMEETING: {
    CREATE: "/teacherMeeting",
    UPDATE: "/updateTeacherMeeting",
    GET_MEETING: "/teacherMeeting",
    GET_STUDENTMEETING_LIST: "/StudentMeetinglist",
    GET_TEACHER_MEET: "/teacher",
  },

  FEEBACK: {
    TEACHER_FEEDBACK: "/teacherfeedback",
    SUPERVISOR_FEEDBACK: "/allfeedback",
    SUPERVISORS_FEEDBACK: "/supervisorfeedback",
    CREATE_FEEDBACK: "/feedback",
  },

  PROFILE: {
    STUDENT_PROFILE: "/studentProfile",
  },

  PLAN: {
    CREATE_PLAN: "/plans",
    CREATE_PLAN_CHANGE_REQUEST: "/plan-change-request",
    GET_ACTIVE_PLANS: "/api/plans/active",
    PLAN_CARD_COUNT: "/plans/dashboard",
    PLAN_ACTIVITY: "/plans/dashboard",
    GET_TOP_PERFORMING_PLAN: "/plans/dashboard",
    PLAN_TABLE: "/plans",
    PLAN_ANALYTICS: "/plans/analytics",
    GET_PLAN_BY_ID: "/plans/${planId}",
    UPDATE_PLAN: "/plans/${planId}",
    ADD_BILLING_PERIOD: "/plans/${planId}/billing-period",
    UPDATE_BILLING_PERIOD: "/plans/${planId}/billing-period/${billingPeriodId}",
  },
  SUBSCRIPTION: {
    GROWTH_ANALYTICS: "/subscription/analytics/growth",
  },
  TRIALS: {
    GET_TRIALS: "/subscription-trials",
    GET_TRIALS_DASHBOARD_COUNT: "/subscription-trials/dashboard-count",
    UPDATE_TRIALS: "/subscription-trials",
  },
  TENANT: {
    GET_TENANT: "/tenant",
    GET_BY_ID: (tenantId: string) =>
      `/tenant/${encodeURIComponent(tenantId)}`,
    GET_TENANT_SUBSCRIPTION: (tenantId: string) =>
      `/tenant-subscription/${encodeURIComponent(tenantId)}`,
    GET_USERS_BY_ROLE: (tenantId: string, role: string) =>
      `/tenant/${encodeURIComponent(tenantId)}/users?role=${encodeURIComponent(role)}`,
    CREATE_TENANT: "/tenant",
    UPDATE_TENANT: "/tenant/{tenantId}",
    TENANT_OVERVIEW: "/tenant/{tenantCode}",
    TENANT_DETAILS: "/tenant/{tenantCode}/details",
    TENANT_PORTAL_DASHBOARD: "/tenant-portal-dashboard/{tenantCode}",
    UPDATE_SUBSCRIPTION_PLAN: "/tenant/subscription-plan/{tenantCode}",
    GET_ANALYTICS_CARDS: "/tenants/analytics/cards",
    GET_ANALYTICS_DASHBOARD_GROWTH: "/tenant/analytics/dashboard/growth",
    TENANT_AUDIT_LOGS: "/audit-log/tenant/{tenantCode}",
    TENANT_ACTIVITY_SUMMARY: "/audit-log/dashboard/activity-summary",
    TENANT_SUBSCRIPTION_LIST_CARD: "/tenant-subscription",
    DOWNLOAD_BACKUP: (backupId: string) =>
  `/backup/download/${backupId}`,
    GET_BACKUP_STATUS: (backupId: string) =>
  `/backup/status/${backupId}`,
  },
  PORTAL: {
    GET_ALL: "/portal",
    GET_DASHBOARD_COUNT: "/portal/dashboard/count",
    GET_BY_TENANT: "/portal/tenant/{tenantId}",
    CREATE_BY_TENANT: "/portal/tenant",
    UPDATE_STATUS: "/portal/tenant/{tenantPortalId}/status",
  },
  PORTAL_REQUEST: {
    CREATE: "/portal-request/create",
  },
  MODULE_TENANT: {
    GET_CONFIG: "/modules/tenant/config",
  },
  FEATURE_CONTROL: {
    GET_ALL: "/feature-control/all",
    GET_FEATURE_SUMMARY_BY_TENANT: "/features/card/tenant/{tenantId}",
    GET_CARD_SUMMARY: "/features/card",
  },
  UPDATES: {
    CREATE: "/api/updates",
    GET_DASHBOARD_CARDS: "/api/updates/dashboard/cards",
    GET_TABLE: "/api/updates/table",
    GET_BY_ID: "/api/updates",
  },
  MODULE: {
    GET_LIST: "/modules",
    UPDATE_PARENT_ACCESS: "/modules/{parentModuleId}/enable",
    UPDATE_CHILD_ACCESS:
      "/modules/{parentModuleId}/children/{childModuleId}/enable",
    UPDATE_PARENT_FEATURE_ACCESS:
      "/modules/{parentModuleId}/features/{featureId}/enable",
    UPDATE_CHILD_FEATURE_ACCESS:
      "/modules/{parentModuleId}/children/{childModuleId}/features/{featureId}/enable",
  },
  FINANCE: {
    GET_ANALYTICS_COUNT: "/finance/analytics/count",
    GET_REVENUE_GRAPH: "/finance/analytics/graph",
    GET_TODAY_ACTIVITIES: "/finance/today-activities",
  },
};
