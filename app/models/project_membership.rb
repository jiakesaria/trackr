# frozen_string_literal: true

class ProjectMembership < ApplicationRecord
  ROLES = %w[viewer member owner].freeze

  belongs_to :project
  belongs_to :user

  validates :role, inclusion: { in: ROLES }
  validates :user_id, uniqueness: { scope: :project_id }
end
