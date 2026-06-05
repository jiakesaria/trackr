# frozen_string_literal: true

class IssuePolicy < ApplicationPolicy
  def index?
    project_member_or_above?
  end

  def show?
    project_member_or_above?
  end

  def create?
    project_owner_or_member?
  end

  def update?
    project_owner_or_member?
  end

  def destroy?
    project_owner?
  end

  class Scope < Scope
    def resolve
      member_project_ids = ProjectMembership.where(user:).select(:project_id)
      accessible_project_ids = Project.where(owner: user).or(Project.where(id: member_project_ids)).select(:id)
      scope.where(project_id: accessible_project_ids)
    end
  end

  private

  def project
    record.project
  end

  def project_owner?
    project.owner_id == user.id
  end

  def project_member_role
    project.role_for(user)
  end

  def project_owner_or_member?
    role = project_member_role
    role == 'owner' || role == 'member'
  end

  def project_member_or_above?
    project_member_role.present?
  end
end
