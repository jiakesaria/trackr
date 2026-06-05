# frozen_string_literal: true

class Project < ApplicationRecord
  belongs_to :owner, class_name: 'User'
  has_many :project_memberships, dependent: :destroy
  has_many :members, through: :project_memberships, source: :user
  has_many :issues, dependent: :destroy

  validates :name, presence: true

  def role_for(user)
    return 'owner' if owner_id == user.id

    project_memberships.find_by(user:)&.role
  end
end
