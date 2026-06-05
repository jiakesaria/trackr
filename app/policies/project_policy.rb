# frozen_string_literal: true

class ProjectPolicy < ApplicationPolicy
  def index?
    true
  end

  def show?
    member_or_above?
  end

  def create?
    true
  end

  def update?
    owner?
  end

  def destroy?
    owner?
  end

  class Scope < Scope
    def resolve
      member_project_ids = ProjectMembership.where(user:).select(:project_id)
      scope.where(owner: user).or(scope.where(id: member_project_ids)).distinct
    end
  end

  private

  def owner?
    record.owner_id == user.id
  end

  def member_or_above?
    owner? || record.project_memberships.exists?(user:)
  end
end
