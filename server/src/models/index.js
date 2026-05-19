const sequelize = require('../config/database');
const User = require('./User');
const Project = require('./Project');
const Task = require('./Task');
const File = require('./File');
const Comment = require('./Comment');
const Notification = require('./Notification');

// User - Project associations
User.hasMany(Project, { foreignKey: 'client_id', as: 'clientProjects' });
Project.belongsTo(User, { foreignKey: 'client_id', as: 'client' });

User.hasMany(Project, { foreignKey: 'created_by', as: 'createdProjects' });
Project.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

// Project - Task associations
Project.hasMany(Task, { foreignKey: 'project_id', as: 'tasks', onDelete: 'CASCADE' });
Task.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

// User - Task associations
User.hasMany(Task, { foreignKey: 'assigned_to', as: 'assignedTasks' });
Task.belongsTo(User, { foreignKey: 'assigned_to', as: 'assignee' });

User.hasMany(Task, { foreignKey: 'assigned_by', as: 'createdTasks' });
Task.belongsTo(User, { foreignKey: 'assigned_by', as: 'assigner' });

// Project - File associations
Project.hasMany(File, { foreignKey: 'project_id', as: 'files', onDelete: 'CASCADE' });
File.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

User.hasMany(File, { foreignKey: 'uploaded_by', as: 'uploadedFiles' });
File.belongsTo(User, { foreignKey: 'uploaded_by', as: 'uploader' });

// Project - Comment associations
Project.hasMany(Comment, { foreignKey: 'project_id', as: 'comments', onDelete: 'CASCADE' });
Comment.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

User.hasMany(Comment, { foreignKey: 'user_id', as: 'comments' });
Comment.belongsTo(User, { foreignKey: 'user_id', as: 'author' });

Comment.hasMany(Comment, { foreignKey: 'parent_id', as: 'replies' });
Comment.belongsTo(Comment, { foreignKey: 'parent_id', as: 'parent' });

// User - Notification associations
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = {
  sequelize,
  User,
  Project,
  Task,
  File,
  Comment,
  Notification,
};
