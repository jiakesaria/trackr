# frozen_string_literal: true

class ProjectMembershipPolicy < ApplicationPolicy
  def index?
    project_member_or_above?
  end

  def create?
    project_owner?
  end

  def update?
    project_owner?
  end

  def destroy?
    project_owner?
  end

  class Scope < Scope
    def resolve
      scope.joins(:project).where(projects: { owner_id: user.id })
    end
  end

  private

  def project
    record.project
  end

  def project_owner?
    project.owner_id == user.id
  end

  def project_member_or_above?
    project.owner_id == user.id || project.project_memberships.exists?(user:)
  end
end
