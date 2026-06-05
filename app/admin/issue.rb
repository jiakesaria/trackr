# frozen_string_literal: true

ActiveAdmin.register Issue do
  permit_params :title, :description, :status, :priority, :project_id, :assignee_id
end
